import type { Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import { User } from '../models/User.model.js';
import { env } from '../config/env.js';
import { ApiError } from '../utils/ApiError.js';
import type { AuthRequest, JwtPayload } from '../types/index.js';
import { ROLE_PERMISSIONS, type UserRole, type Permission } from '../constants/index.js';

// ─── Authentication Middleware ────────────────────────────────────────────────
// Verifies JWT from Authorization header and attaches user to request.

export async function authenticate(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      throw ApiError.unauthorized('No token provided');
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    if (decoded.type !== 'access') {
      throw ApiError.unauthorized('Invalid token type');
    }

    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      throw ApiError.unauthorized('User not found');
    }

    req.user = user;
    next();
  } catch (error) {
    if (error instanceof ApiError) {
      next(error);
    } else if (error instanceof jwt.TokenExpiredError) {
      next(ApiError.unauthorized('Token expired'));
    } else if (error instanceof jwt.JsonWebTokenError) {
      next(ApiError.unauthorized('Invalid token'));
    } else {
      next(ApiError.unauthorized('Authentication failed'));
    }
  }
}

// ─── Optional Authentication Middleware ───────────────────────────────────────
// Like authenticate, but doesn't fail if no token is present.
// Used for endpoints that work with or without authentication (e.g. logout).

export async function optionalAuthenticate(
  req: AuthRequest,
  _res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
      return next(); // No token — continue without user
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, env.JWT_SECRET) as JwtPayload;

    if (decoded.type === 'access') {
      const user = await User.findById(decoded.userId).select('-password');
      if (user) {
        req.user = user;
      }
    }

    next();
  } catch {
    // Token is invalid/expired — continue without user
    next();
  }
}

// ─── Role Authorization Middleware ────────────────────────────────────────────
// Restricts access to specific roles. Must be used after authenticate.

export function authorize(...roles: UserRole[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw ApiError.unauthorized('Not authenticated');
    }

    if (!roles.includes(req.user.role as UserRole)) {
      throw ApiError.forbidden('Insufficient permissions');
    }

    next();
  };
}

// ─── Permission Authorization Middleware ──────────────────────────────────────
// Checks if the authenticated user's role has ALL of the required permissions.
// Must be used after authenticate.
//
// Usage:
//   router.delete('/contacts/:id', authenticate, requirePermission('contacts:delete'), handler);
//   router.get('/analytics', authenticate, requirePermission('analytics:view'), handler);

export function requirePermission(...requiredPermissions: Permission[]) {
  return (req: AuthRequest, _res: Response, next: NextFunction): void => {
    if (!req.user) {
      throw ApiError.unauthorized('Not authenticated');
    }

    const userRole = req.user.role as UserRole;
    const rolePermissions = ROLE_PERMISSIONS[userRole];

    if (!rolePermissions) {
      throw ApiError.forbidden('Unknown role');
    }

    const hasAll = requiredPermissions.every((perm) =>
      rolePermissions.includes(perm)
    );

    if (!hasAll) {
      throw ApiError.forbidden(
        `Missing required permission(s): ${requiredPermissions.join(', ')}`
      );
    }

    next();
  };
}
