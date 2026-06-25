import type { NextFunction, Request, Response } from 'express';

// Express 4 doesn't forward rejected promises to the error handler.
// Wrap async route handlers so thrown errors reach errorHandler via next().
type AsyncRoute = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;

export const asyncHandler =
  (fn: AsyncRoute) => (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
