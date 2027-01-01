import winston from 'winston';
import path from 'path';
import { env } from '../config/env.js';

// ─── Log Format ───────────────────────────────────────────────────────────────

const logFormat = winston.format.combine(
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.errors({ stack: true }),
  winston.format.printf(({ timestamp, level, message, stack }) => {
    return stack
      ? `${timestamp} [${level.toUpperCase()}]: ${message}\n${stack}`
      : `${timestamp} [${level.toUpperCase()}]: ${message}`;
  })
);

// ─── Transports ───────────────────────────────────────────────────────────────

const transports: winston.transport[] = [
  // Console — always active
  new winston.transports.Console({
    format: winston.format.combine(winston.format.colorize(), logFormat),
  }),
];

// File transport — only in production or when logs directory exists
if (env.isProd) {
  const logsDir = path.resolve(process.cwd(), 'logs');

  transports.push(
    new winston.transports.File({
      filename: path.join(logsDir, 'error.log'),
      level: 'error',
      format: logFormat,
      maxsize: 5 * 1024 * 1024, // 5MB
      maxFiles: 5,
    }),
    new winston.transports.File({
      filename: path.join(logsDir, 'combined.log'),
      format: logFormat,
      maxsize: 5 * 1024 * 1024,
      maxFiles: 5,
    })
  );
}

// ─── Logger Instance ──────────────────────────────────────────────────────────

export const logger = winston.createLogger({
  level: env.isDev ? 'debug' : 'info',
  format: logFormat,
  transports,
  exitOnError: false,
});
