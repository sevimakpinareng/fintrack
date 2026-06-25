import type { Request, Response } from 'express';
import { unauthorized } from '../../lib/errors.js';
import * as authService from './auth.service.js';

export async function register(req: Request, res: Response): Promise<void> {
  const result = await authService.register(req.body);
  res.status(201).json(result);
}

export async function login(req: Request, res: Response): Promise<void> {
  const result = await authService.login(req.body);
  res.status(200).json(result);
}

export async function me(req: Request, res: Response): Promise<void> {
  // requireAuth guarantees userId, but narrow defensively.
  if (!req.userId) throw unauthorized();
  const user = await authService.getById(req.userId);
  res.status(200).json({ user });
}
