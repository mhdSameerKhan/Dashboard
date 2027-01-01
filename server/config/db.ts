import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

// ─── Mongoose Global Config ──────────────────────────────────────────────────

mongoose.set('strictQuery', true);

// ─── Connection ───────────────────────────────────────────────────────────────

export async function connectDB(): Promise<void> {
  try {
    const conn = await mongoose.connect(env.MONGODB_URI, {
      serverSelectionTimeoutMS: 5000, // Fail fast in dev
    });
    logger.info(`MongoDB connected: ${conn.connection.host}`);
  } catch (error) {
    logger.error('MongoDB connection failed:', error);

    if (env.isProd) {
      process.exit(1);
    }

    // In dev, warn but don't crash — allows server to start for health checks
    logger.warn('Server starting without database. Requests that need data will fail.');
  }
}

// ─── Connection Events ────────────────────────────────────────────────────────

mongoose.connection.on('error', (err) => {
  logger.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected');
});
