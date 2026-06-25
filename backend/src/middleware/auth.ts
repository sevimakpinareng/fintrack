import type { NextFunction, Request, Response } from 'express';
import { unauthorized } from '../lib/errors.js';
import { verifyToken } from '../lib/jwt.js';

// Augment Express Request with the authenticated user id.
declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}

// Requires a valid "Authorization: Bearer <token>" header. On success it sets
// req.userId; otherwise it forwards a 401 to the error handler.
export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;

  if (!header?.startsWith('Bearer ')) {
    return next(unauthorized('Missing or malformed Authorization header'));
  }

  const token = header.slice('Bearer '.length).trim();

  try {
    const { userId } = verifyToken(token);
    req.userId = userId;
    next();
  } catch {
    next(unauthorized('Invalid or expired token'));
  }
}

// Returns the authenticated user id, narrowing the optional type. requireAuth
// guarantees it is present on protected routes; this is a defensive fallback.
export function getUserId(req: Request): string {
  if (!req.userId) throw unauthorized();
  return req.userId;
}
