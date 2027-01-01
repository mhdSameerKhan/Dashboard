import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import { connectDB } from './config/db.js';
import { logger } from './utils/logger.js';
import { httpLogger } from './middleware/logger.middleware.js';
import { errorHandler } from './middleware/error.middleware.js';
import apiRoutes from './routes/index.js';

// ─── Create Express App ──────────────────────────────────────────────────────

const app = express();

// Hosting platforms put one proxy in front of the app. Without this, the rate limit would see
// every visitor as the same address.
if (env.isProd) app.set('trust proxy', 1);

// ─── Security Middleware ──────────────────────────────────────────────────────

app.use(helmet());
app.use(
  cors({
    origin: env.isProd
      ? env.FRONTEND_URL
      : [env.FRONTEND_URL, 'http://localhost:5173', 'http://localhost:4173'],
    credentials: true,
  })
);

// ─── Body Parsing ─────────────────────────────────────────────────────────────

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

// ─── HTTP Request Logging ─────────────────────────────────────────────────────

app.use(httpLogger);

// ─── API Routes ───────────────────────────────────────────────────────────────

app.use('/api', apiRoutes);

// ─── 404 Handler ──────────────────────────────────────────────────────────────

app.use((_req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${_req.method} ${_req.originalUrl}`,
  });
});

// ─── Global Error Handler (must be last) ──────────────────────────────────────

app.use(errorHandler);

// ─── Start Server ─────────────────────────────────────────────────────────────

async function startServer(): Promise<void> {
  // Connect to MongoDB
  await connectDB();

  const server = app.listen(env.PORT, () => {
    logger.info(`🚀 Server running on port ${env.PORT} (${env.NODE_ENV})`);
    logger.info(`📡 API available at http://localhost:${env.PORT}/api`);
  });

  // ─── Graceful Shutdown ────────────────────────────────────────────────────

  const shutdown = (signal: string) => {
    logger.info(`${signal} received. Shutting down gracefully...`);
    server.close(() => {
      logger.info('HTTP server closed');
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  process.on('unhandledRejection', (reason) => {
    logger.error('Unhandled Rejection:', reason);
  });

  process.on('uncaughtException', (error) => {
    logger.error('Uncaught Exception:', error);
    process.exit(1);
  });
}

startServer();
