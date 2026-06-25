import type { NextFunction, Request, Response } from 'express';
import type { ZodTypeAny } from 'zod';

// Validates and *replaces* req.body with the parsed (typed, stripped) result.
// Throwing the ZodError lets the central error handler format it.
export const validateBody =
  (schema: ZodTypeAny) => (req: Request, _res: Response, next: NextFunction) => {
    req.body = schema.parse(req.body);
    next();
  };
