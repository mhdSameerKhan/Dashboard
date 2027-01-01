import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.model.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';
import type { IUser, JwtPayload } from '../types/index.js';
import { USER_ROLES } from '../constants/index.js';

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

type Lifetime = jwt.SignOptions['expiresIn'];

function generateAccessToken(userId: string): string {
  return jwt.sign({ userId, type: 'access' } satisfies JwtPayload, env.JWT_SECRET, {
    expiresIn: env.JWT_EXPIRES_IN as Lifetime,
  });
}

function generateRefreshToken(userId: string, rememberMe = false): string {
  return jwt.sign(
    { userId, type: 'refresh', rememberMe } satisfies JwtPayload,
    env.JWT_REFRESH_SECRET,
    {
      expiresIn: rememberMe ? (env.JWT_REFRESH_EXPIRES_IN as Lifetime) : '24h',
      // Two sign-ins in the same second still get two different tokens.
      jwtid: crypto.randomUUID(),
    }
  );
}

/**
 * Only the hash of a token is stored. SHA-256 is the right tool here: the tokens are long and
 * random, and bcrypt would only read the first 72 bytes, which all tokens of one user share.
 */
const hashToken = (token: string) => crypto.createHash('sha256').update(token).digest('hex');

// ─── Register ─────────────────────────────────────────────────────────────────

export async function registerUser(data: RegisterData): Promise<AuthResult> {
  // Check if user already exists
  const existingUser = await User.findOne({ email: data.email.toLowerCase() });
  if (existingUser) {
    throw ApiError.conflict('A user with this email already exists', {
      email: ['A user with this email already exists'],
    });
  }

  // The first account of a new installation is the admin. Everyone after that starts as a member.
  const isFirst = (await User.estimatedDocumentCount()) === 0;
  const user = await User.create({
    firstName: data.firstName,
    lastName: data.lastName,
    email: data.email,
    password: data.password,
    role: isFirst ? USER_ROLES.ADMIN : USER_ROLES.MEMBER,
  });

  // Generate tokens
  const accessToken = generateAccessToken(user.id as string);
  const refreshToken = generateRefreshToken(user.id as string, true);

  // Store hashed refresh token
  user.refreshTokens = [hashToken(refreshToken)];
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
  const user = await User.findOne({ email: email.toLowerCase() }).select(
    '+password +refreshTokens'
  );

  if (!user) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw ApiError.unauthorized('Invalid email or password');
  }

  if (!user.isActive) {
    throw ApiError.forbidden('This account has been deactivated');
  }

  // Generate tokens
  const accessToken = generateAccessToken(user.id as string);
  const refreshToken = generateRefreshToken(user.id as string, rememberMe);

  // Store hashed refresh token (cap at 5 sessions to prevent unbounded growth)
  user.refreshTokens = [...(user.refreshTokens ?? []).slice(-4), hashToken(refreshToken)];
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
): Promise<{ accessToken: string; refreshToken: string; rememberMe: boolean }> {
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
  if (!user || !user.isActive) {
    throw ApiError.unauthorized('This account is not available');
  }

  const tokens = user.refreshTokens ?? [];
  const oldHash = hashToken(oldRefreshToken);

  if (!tokens.includes(oldHash)) {
    // This token was used before. Someone may have copied it, so every session ends.
    logger.warn(`Refresh token reuse detected for user ${decoded.userId}. Clearing all sessions.`);
    user.refreshTokens = [];
    await user.save();
    throw ApiError.unauthorized('Token has been revoked. Please login again.');
  }

  // Rotate: the old token stops working, and the new one keeps the "remember me" choice.
  const rememberMe = decoded.rememberMe ?? false;
  const refreshToken = generateRefreshToken(user.id as string, rememberMe);
  user.refreshTokens = [...tokens.filter((hash) => hash !== oldHash), hashToken(refreshToken)];
  await user.save();

  return { accessToken: generateAccessToken(user.id as string), refreshToken, rememberMe };
}

// ─── Logout ───────────────────────────────────────────────────────────────────

/** Ends one session. The refresh token is enough, so this also works after the access token expired. */
export async function logoutUser(refreshToken: string): Promise<void> {
  const hash = hashToken(refreshToken);
  await User.updateOne({ refreshTokens: hash }, { $pull: { refreshTokens: hash } });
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

  // Store hashed token with 1-hour expiry
  user.passwordResetToken = hashToken(rawToken);
  user.passwordResetExpires = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await user.save();

  return rawToken;
}

// ─── Reset Password ──────────────────────────────────────────────────────────

export async function resetPassword(rawToken: string, newPassword: string): Promise<void> {
  const user = await User.findOne({
    passwordResetToken: hashToken(rawToken),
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

// ─── Own Profile ─────────────────────────────────────────────────────────────

export async function updateProfile(
  userId: string,
  data: { firstName: string; lastName: string; email: string }
): Promise<IUser> {
  const taken = await User.exists({ email: data.email, _id: { $ne: userId } });
  if (taken) {
    throw ApiError.conflict('Another user has this email address', {
      email: ['Another user has this email address'],
    });
  }

  const user = await User.findById(userId);
  if (!user) {
    throw ApiError.notFound('User not found');
  }

  user.set({ firstName: data.firstName, lastName: data.lastName, email: data.email });
  await user.save();
  return user;
}

export async function changePassword(
  userId: string,
  currentPassword: string,
  newPassword: string,
  refreshToken = ''
): Promise<void> {
  const user = await User.findById(userId).select('+password +refreshTokens');
  if (!user || !(await user.comparePassword(currentPassword))) {
    throw ApiError.badRequest('Current password is not correct', {
      currentPassword: ['Current password is not correct'],
    });
  }

  user.password = newPassword;
  // Every other device is signed out. This one stays signed in.
  const current = hashToken(refreshToken);
  user.refreshTokens = (user.refreshTokens ?? []).filter((hash) => hash === current);
  await user.save();
}
