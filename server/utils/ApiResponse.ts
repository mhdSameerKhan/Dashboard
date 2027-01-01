import type { Response } from 'express';
import { HTTP_STATUS } from '../constants/index.js';

// ─── Standardized Success Response ────────────────────────────────────────────
// Matches the frontend's ApiResponse<T> interface:
//   { success: true, message: string, data: T }

interface SuccessResponseOptions<T> {
  res: Response;
  data?: T;
  message?: string;
  statusCode?: number;
}

export function sendSuccess<T>({
  res,
  data = undefined as unknown as T,
  message = 'Success',
  statusCode = HTTP_STATUS.OK,
}: SuccessResponseOptions<T>): void {
  res.status(statusCode).json({
    success: true,
    message,
    data,
  });
}
