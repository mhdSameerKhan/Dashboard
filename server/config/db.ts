import mongoose from 'mongoose';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

// ─── Mongoose Global Config ──────────────────────────────────────────────────

mongoose.set('strictQuery', true);

// Transform _id → id and remove __v globally
mongoose.set('toJSON', {
  virtuals: true,
  transform: (_doc: mongoose.Document, ret: Record<string, unknown>) => {
    ret.id = ret._id;
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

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
    logger.warn('Server starting without database. Auth endpoints will fail.');
  }
}

// ─── Connection Events ────────────────────────────────────────────────────────

mongoose.connection.on('error', (err) => {
  logger.error('MongoDB connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  logger.warn('MongoDB disconnected');
});
