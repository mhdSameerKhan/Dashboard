import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.model.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';
import type { IUser, JwtPayload } from '../types/index.js';
import { BCRYPT_SALT_ROUNDS } from '../constants/index.js';

// ─── Types ────────────────────────────────────────────────────────────────────

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
}

interface AuthResult {
  user: IUser;
  accessToken: string;
  refreshToken: string;
}

// ─── Token Generation ─────────────────────────────────────────────────────────

function generateAccessToken(userId: string): string {
  return jwt.sign({ userId, type: 'access' } satisfies Omit<JwtPayload, 'iat' | 'exp'>, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN,
  });
}

function generateRefreshToken(userId: string, rememberMe = false): string {
  return jwt.sign({ userId, type: 'refresh' } satisfies Omit<JwtPayload, 'iat' | 'exp'>, env.JWT_REFRESH_SECRET, {
    expiresIn: rememberMe ? env.JWT_REFRESH_EXPIRES_IN : '24h',
  });
}

// ─── Register ─────────────────────────────────────────────────────────────────

export async function registerUser(data: RegisterData): Promise<AuthResult> {
  // Check if user already exists
  const existingUser = await User.findOne({ email: data.email.toLowerCase() });
  if (existingUser) {
    throw ApiError.conflict('A user with this email already exists');
  }

  // Create user
  const user = await User.create({
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    password: data.password,
  });

  // Generate tokens
  const accessToken = generateAccessToken(user.id as string);
  const refreshToken = generateRefreshToken(user.id as string, true);

  // Store hashed refresh token
  const hashedRefreshToken = await bcrypt.hash(refreshToken, BCRYPT_SALT_ROUNDS);
  user.refreshTokens = [hashedRefreshToken];
  await user.save();

  return { user, accessToken, refreshToken };
}

// ─── Login ────────────────────────────────────────────────────────────────────

export async function loginUser(
  email: string,
  password: string,
  rememberMe = false
): Promise<AuthResult> {
  // Find user with password and refreshTokens fields included
  const user = await User.findOne({ email: email.toLowerCase() }).select('+password +refreshTokens');

  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  // Generate tokens
  const accessToken = generateAccessToken(user.id as string);
  const refreshToken = generateRefreshToken(user.id as string, rememberMe);

  // Store hashed refresh token (cap at 5 sessions to prevent unbounded growth)
  const hashedRefreshToken = await bcrypt.hash(refreshToken, BCRYPT_SALT_ROUNDS);
  const tokens = user.refreshTokens || [];
  if (tokens.length >= 5) {
    tokens.shift(); // Remove oldest session
  }
  tokens.push(hashedRefreshToken);
  user.refreshTokens = tokens;
  await user.save();

  // Remove sensitive data from the returned user object
  user.password = undefined as unknown as string;
  user.refreshTokens = undefined as unknown as string[];

  return { user, accessToken, refreshToken };
}

// ─── Refresh Access Token ─────────────────────────────────────────────────────
// Implements refresh token rotation: old token is invalidated, new pair is issued.

export async function refreshAccessToken(
  oldRefreshToken: string
): Promise<{ accessToken: string; refreshToken: string }> {
  // Verify the refresh token signature
  let decoded: JwtPayload;
  try {
    decoded = jwt.verify(oldRefreshToken, env.JWT_REFRESH_SECRET) as JwtPayload;
  } catch {
    throw ApiError.unauthorized('Invalid or expired refresh token');
  }

  if (decoded.type !== 'refresh') {
    throw ApiError.unauthorized('Invalid token type');
  }

  // Find user with refresh tokens
  const user = await User.findById(decoded.userId).select('+refreshTokens');
  if (!user) {
    throw ApiError.unauthorized('User not found');
  }

  // Find and validate the matching refresh token
  const tokens = user.refreshTokens || [];
  let matchIndex = -1;

  for (let i = 0; i < tokens.length; i++) {
    const isMatch = await bcrypt.compare(oldRefreshToken, tokens[i]);
    if (isMatch) {
      matchIndex = i;
      break;
    }
  }

  if (matchIndex === -1) {
    // Token reuse detected — potential theft. Invalidate ALL sessions.
    logger.warn(`Refresh token reuse detected for user ${decoded.userId}. Clearing all sessions.`);
    user.refreshTokens = [];
    await user.save();
    throw ApiError.unauthorized('Token has been revoked. Please login again.');
  }

  // Rotate: remove old token, add new hashed token
  tokens.splice(matchIndex, 1);

  const newAccessToken = generateAccessToken(user.id as string);
  const newRefreshToken = generateRefreshToken(user.id as string, true);
  const hashedNewRefreshToken = await bcrypt.hash(newRefreshToken, BCRYPT_SALT_ROUNDS);

  tokens.push(hashedNewRefreshToken);
  user.refreshTokens = tokens;
  await user.save();

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
}

// ─── Logout ───────────────────────────────────────────────────────────────────

export async function logoutUser(
  userId: string,
  refreshToken?: string
): Promise<void> {
  const user = await User.findById(userId).select('+refreshTokens');
  if (!user) return;

  if (refreshToken) {
    // Remove the specific refresh token
    const tokens = user.refreshTokens || [];
    const remaining: string[] = [];

    for (const hashedToken of tokens) {
      const isMatch = await bcrypt.compare(refreshToken, hashedToken);
      if (!isMatch) {
        remaining.push(hashedToken);
      }
    }

    user.refreshTokens = remaining;
  } else {
    // No specific token provided — clear all sessions
    user.refreshTokens = [];
  }

  await user.save();
}

// ─── Forgot Password ─────────────────────────────────────────────────────────
// Generates a crypto-random token, hashes it, stores it on the user document.
// Returns the raw token so the caller can send it (e.g. via email or console log).

export async function forgotPassword(email: string): Promise<string | null> {
  const user = await User.findOne({ email: email.toLowerCase() });

  if (!user) {
    // Don't reveal whether the email exists — return null silently
    return null;
  }

  // Generate a random reset token
  const rawToken = crypto.randomBytes(32).toString('hex');
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  // Store hashed token with 1-hour expiry
  user.passwordResetToken = hashedToken;
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await user.save();

  return rawToken;
}

// ─── Reset Password ──────────────────────────────────────────────────────────

export async function resetPassword(
  rawToken: string,
  newPassword: string
): Promise<void> {
  // Hash the raw token to match against stored hash
  const hashedToken = crypto.createHash('sha256').update(rawToken).digest('hex');

  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpires: { $gt: new Date() },
  }).select('+refreshTokens');

  if (!user) {
    throw ApiError.badRequest('Invalid or expired reset token');
  }

  // Update password (pre-save hook will hash it)
  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpires = undefined;

  // Invalidate all existing sessions (force re-login everywhere)
  user.refreshTokens = [];

  await user.save();
}
