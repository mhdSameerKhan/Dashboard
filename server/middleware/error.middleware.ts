import type { Request, Response, NextFunction } from 'express';
import mongoose from 'mongoose';
import { ApiError } from '../utils/ApiError.js';
import { logger } from '../utils/logger.js';
import { env } from '../config/env.js';

// ─── Global Error Handler ─────────────────────────────────────────────────────
// Must be the last middleware. Catches all thrown/next'd errors and sends
// a structured JSON response matching the frontend's ApiError interface.

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Default to 500
  let statusCode = 500;
  let message = 'Internal server error';
  let errors: Record<string, string[]> | undefined;

  // ── Known ApiError ──────────────────────────────────────────────────────
  if (err instanceof ApiError) {
    statusCode = err.statusCode;
    message = err.message;
    errors = err.errors;
  }

  // ── Mongoose Validation Error ───────────────────────────────────────────
  else if (err instanceof mongoose.Error.ValidationError) {
    statusCode = 400;
    message = 'Validation failed';
    errors = {};
    for (const [field, error] of Object.entries(err.errors)) {
      errors[field] = [error.message];
    }
  }

  // ── Mongoose Cast Error (invalid ObjectId) ──────────────────────────────
  else if (err instanceof mongoose.Error.CastError) {
    statusCode = 400;
    message = `Invalid ${err.path}: ${err.value}`;
  }

  // ── Mongoose Duplicate Key Error ────────────────────────────────────────
  else if (err.name === 'MongoServerError' && (err as Record<string, unknown>).code === 11000) {
    statusCode = 409;
    const keyValue = (err as Record<string, unknown>).keyValue as Record<string, unknown>;
    const field = Object.keys(keyValue)[0];
    message = `${field} already exists`;
    errors = { [field]: [`This ${field} is already in use`] };
  }

  // ── JWT Errors ──────────────────────────────────────────────────────────
  else if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  } else if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  // Log error (full stack in dev, message only in prod)
  if (statusCode >= 500) {
    logger.error(`${statusCode} - ${message}`, { stack: err.stack });
  } else {
    logger.warn(`${statusCode} - ${message}`);
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(errors && { errors }),
    ...(env.isDev && statusCode >= 500 && { stack: err.stack }),
  });
}
