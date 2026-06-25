import type { Request, Response } from 'express';
import { getUserId } from '../../middleware/auth.js';
import { monthParamSchema } from './budgets.schema.js';
import * as budgetService from './budgets.service.js';

export async function list(req: Request, res: Response): Promise<void> {
  const budgets = await budgetService.list(getUserId(req));
  res.json({ budgets });
}

export async function upsert(req: Request, res: Response): Promise<void> {
  const month = monthParamSchema.parse(req.params.month);
  const budget = await budgetService.upsert(getUserId(req), month, req.body);
  res.json({ budget });
}

export async function getStatus(req: Request, res: Response): Promise<void> {
  const month = monthParamSchema.parse(req.params.month);
  const status = await budgetService.getStatus(getUserId(req), month);
  res.json(status);
}

export async function getSummary(req: Request, res: Response): Promise<void> {
  const month = monthParamSchema.parse(req.params.month);
  const summary = await budgetService.getSummary(getUserId(req), month);
  res.json(summary);
}

export async function remove(req: Request, res: Response): Promise<void> {
  const month = monthParamSchema.parse(req.params.month);
  await budgetService.remove(getUserId(req), month);
  res.status(204).send();
}
