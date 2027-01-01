import dotenv from 'dotenv';
import path from 'path';

// Load .env from project root
dotenv.config({ path: path.resolve(process.cwd(), '.env'), quiet: true });

// ─── Environment Configuration ────────────────────────────────────────────────

export const env = {
  // Server
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '3000', 10),

  // Database
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/dashboard',

  // JWT — Access Token (short-lived)
  JWT_SECRET: process.env.JWT_SECRET || 'default-secret-change-me',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '15m',

  // JWT — Refresh Token (long-lived)
  JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET || 'default-refresh-secret-change-me',
  JWT_REFRESH_EXPIRES_IN: process.env.JWT_REFRESH_EXPIRES_IN || '7d',

  // Frontend URL (for password reset links, CORS, etc.)
  FRONTEND_URL: process.env.FRONTEND_URL || 'http://localhost:5173',

  // Computed
  get isDev(): boolean {
    return this.NODE_ENV === 'development';
  },
  get isProd(): boolean {
    return this.NODE_ENV === 'production';
  },
} as const;

// The fallback secrets above are public, so a live server must bring its own.
if (env.isProd && (!process.env.JWT_SECRET || !process.env.JWT_REFRESH_SECRET)) {
  throw new Error('Set JWT_SECRET and JWT_REFRESH_SECRET before running in production.');
}
