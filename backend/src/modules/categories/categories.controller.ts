import type { Request, Response } from 'express';
import { getUserId } from '../../middleware/auth.js';
import * as categoryService from './categories.service.js';

export async function list(req: Request, res: Response): Promise<void> {
  const categories = await categoryService.list(getUserId(req));
  res.json({ categories });
}

export async function create(req: Request, res: Response): Promise<void> {
  const category = await categoryService.create(getUserId(req), req.body);
  res.status(201).json({ category });
}

export async function rename(req: Request, res: Response): Promise<void> {
  // params.id is guaranteed by the ":id" route segment.
  const category = await categoryService.rename(getUserId(req), req.params.id!, req.body);
  res.json({ category });
}

export async function remove(req: Request, res: Response): Promise<void> {
  await categoryService.remove(getUserId(req), req.params.id!);
  res.status(204).send();
}
