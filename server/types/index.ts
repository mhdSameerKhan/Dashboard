import type { Request } from 'express';
import type { Document } from 'mongoose';
import type { UserRole } from '../constants/index.js';

// ─── User Document ────────────────────────────────────────────────────────────

export interface IUser extends Document {
  id: string;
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
// `authenticate` puts the signed-in user on every request.

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: IUser;
    }
  }
}

export type AuthRequest = Request;

// ─── JWT Payload ──────────────────────────────────────────────────────────────

export interface JwtPayload {
  userId: string;
  type: 'access' | 'refresh';
  rememberMe?: boolean;
  iat?: number;
  exp?: number;
}
