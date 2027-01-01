import { Request, Response, NextFunction, RequestHandler } from 'express';

// ─── catchAsync ───────────────────────────────────────────────────────────────
// Wraps async route handlers so unhandled promise rejections propagate to
// Express's global error handler instead of crashing the process.

type AsyncHandler = (
  req: Request,
  res: Response,
  next: NextFunction
) => Promise<unknown>;

export function catchAsync(fn: AsyncHandler): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}
