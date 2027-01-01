import type { NextFunction, Request, RequestHandler, Response } from 'express';

/** Sends a rejected promise to the error handler, so a route never has to catch for itself. */
export function catchAsync(
  handler: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
): RequestHandler {
  return (req, res, next) => {
    handler(req, res, next).catch(next);
  };
}
