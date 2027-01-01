import type { Request } from 'express';
import type { Document } from 'mongoose';
import type { UserRole } from '../constants/index.js';

// ─── User Document ────────────────────────────────────────────────────────────

export interface IUser extends Document {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string;
  role: UserRole;
  isActive: boolean;
  refreshTokens: string[];
  passwordResetToken?: string;
  passwordResetExpires?: Date;
  createdAt: Date;
  updatedAt: Date;
  comparePassword(candidatePassword: string): Promise<boolean>;
}

// ─── Authenticated Request ────────────────────────────────────────────────────
// Extends Express Request to include the authenticated user.

export interface AuthRequest extends Request {
  user?: IUser;
}

// ─── JWT Payload ──────────────────────────────────────────────────────────────

export interface JwtPayload {
  userId: string;
  type: 'access' | 'refresh';
  iat?: number;
  exp?: number;
}
