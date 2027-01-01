import type { CookieOptions, NextFunction, Request, Response } from 'express';
import * as authService from '../services/auth.service.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { HTTP_STATUS } from '../constants/index.js';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';
import type { AuthRequest } from '../types/index.js';

// ─── Cookie Options ──────────────────────────────────────────────────────────

const REFRESH_COOKIE_NAME = 'refreshToken';

function getRefreshCookieOptions(maxAge?: number): CookieOptions {
  return {
    httpOnly: true,
    secure: env.isProd,
    sameSite: env.isProd ? 'strict' : 'lax',
    path: '/api/auth',
    maxAge: maxAge ?? 7 * 24 * 60 * 60 * 1000, // 7 days default
  };
}

// ─── Register ─────────────────────────────────────────────────────────────────
// POST /api/auth/register

export async function register(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { firstName, lastName, email, password } = req.body;
    const { user, accessToken, refreshToken } = await authService.registerUser({
      firstName,
      lastName,
      email,
      password,
    });

    // Set refresh token in httpOnly cookie
    res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions());

    sendSuccess({
      res,
      data: { user, accessToken },
      message: 'Registration successful',
      statusCode: HTTP_STATUS.CREATED,
    });
  } catch (error) {
    next(error);
  }
}

// ─── Login ────────────────────────────────────────────────────────────────────
// POST /api/auth/login

export async function login(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const { email, password, rememberMe } = req.body;
    const { user, accessToken, refreshToken } = await authService.loginUser(
      email,
      password,
      rememberMe
    );

    // Cookie max age matches rememberMe preference
    const maxAge = rememberMe
      ? 7 * 24 * 60 * 60 * 1000 // 7 days
      : 24 * 60 * 60 * 1000; // 24 hours

    res.cookie(REFRESH_COOKIE_NAME, refreshToken, getRefreshCookieOptions(maxAge));

    sendSuccess({
      res,
      data: { user, accessToken },
      message: 'Login successful',
    });
  } catch (error) {
    next(error);
  }
}

// ─── Refresh Token ────────────────────────────────────────────────────────────
// POST /api/auth/refresh-token

export async function refreshToken(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const oldRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (!oldRefreshToken) {
      res.status(HTTP_STATUS.UNAUTHORIZED).json({
        success: false,
        message: 'No refresh token provided',
      });
      return;
    }

    const {
      accessToken,
      refreshToken: newRefreshToken,
      rememberMe,
    } = await authService.refreshAccessToken(oldRefreshToken);

    // Rotate the cookie. It lives as long as the token inside it.
    const maxAge = (rememberMe ? 7 : 1) * 24 * 60 * 60 * 1000;
    res.cookie(REFRESH_COOKIE_NAME, newRefreshToken, getRefreshCookieOptions(maxAge));

    sendSuccess({
      res,
      data: { accessToken },
      message: 'Token refreshed',
    });
  } catch (error) {
    // Clear the invalid cookie
    res.clearCookie(REFRESH_COOKIE_NAME, getRefreshCookieOptions(0));
    next(error);
  }
}

// ─── Logout ───────────────────────────────────────────────────────────────────
// POST /api/auth/logout

export async function logout(req: Request, res: Response, next: NextFunction): Promise<void> {
  try {
    const refreshTokenValue = req.cookies?.[REFRESH_COOKIE_NAME];

    if (refreshTokenValue) await authService.logoutUser(refreshTokenValue);

    // Clear the refresh token cookie
    res.clearCookie(REFRESH_COOKIE_NAME, getRefreshCookieOptions(0));

    sendSuccess({
      res,
      message: 'Logged out successfully',
    });
  } catch (error) {
    // Even if logout fails server-side, clear the cookie
    res.clearCookie(REFRESH_COOKIE_NAME, getRefreshCookieOptions(0));
    next(error);
  }
}

// ─── Get Current User ─────────────────────────────────────────────────────────
// GET /api/auth/me

export async function getMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    sendSuccess({
      res,
      data: { user: req.user },
      message: 'User retrieved',
    });
  } catch (error) {
    next(error);
  }
}

// ─── Forgot Password ─────────────────────────────────────────────────────────
// POST /api/auth/forgot-password

export async function forgotPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { email } = req.body;
    const resetToken = await authService.forgotPassword(email);

    // No email service is connected yet, so the link is only logged, and only in development.
    // This is the place to send it by email.
    if (resetToken && env.isDev) {
      const resetUrl = `${env.FRONTEND_URL}/reset-password/${resetToken}`;
      logger.info(`🔑 Password reset link for ${email}: ${resetUrl}`);
    }

    // Always return success (don't reveal whether email exists)
    sendSuccess({
      res,
      message: 'If an account with that email exists, a password reset link has been sent.',
    });
  } catch (error) {
    next(error);
  }
}

// ─── Reset Password ──────────────────────────────────────────────────────────
// POST /api/auth/reset-password/:token

export async function resetPassword(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { token } = req.params;
    const { password } = req.body;

    await authService.resetPassword(String(token), password);

    // Clear any existing refresh token cookie
    res.clearCookie(REFRESH_COOKIE_NAME, getRefreshCookieOptions(0));

    sendSuccess({
      res,
      message: 'Password reset successful. Please login with your new password.',
    });
  } catch (error) {
    next(error);
  }
}

// ─── Own Profile ─────────────────────────────────────────────────────────────
// PATCH /api/auth/me

export async function updateMe(req: AuthRequest, res: Response, next: NextFunction): Promise<void> {
  try {
    const user = await authService.updateProfile(req.user!.id, req.body);
    sendSuccess({ res, data: { user }, message: 'Profile updated' });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/change-password

export async function changePassword(
  req: AuthRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await authService.changePassword(
      req.user!.id,
      req.body.currentPassword,
      req.body.password,
      req.cookies?.[REFRESH_COOKIE_NAME]
    );
    sendSuccess({ res, message: 'Password changed' });
  } catch (error) {
    next(error);
  }
}
