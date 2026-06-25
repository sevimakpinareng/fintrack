import type { Request, Response } from 'express';
import { getUserId } from '../../middleware/auth.js';
import { listTransactionsQuerySchema } from './transactions.schema.js';
import * as transactionService from './transactions.service.js';

export async function create(req: Request, res: Response): Promise<void> {
  const transaction = await transactionService.create(getUserId(req), req.body);
  res.status(201).json({ transaction });
}

export async function list(req: Request, res: Response): Promise<void> {
  // Query params are validated/coerced here (zod errors bubble to the handler).
  const query = listTransactionsQuerySchema.parse(req.query);
  const result = await transactionService.list(getUserId(req), query);
  res.json(result);
}

export async function getOne(req: Request, res: Response): Promise<void> {
  const transaction = await transactionService.getOne(getUserId(req), req.params.id!);
  res.json({ transaction });
}

export async function update(req: Request, res: Response): Promise<void> {
  const transaction = await transactionService.update(getUserId(req), req.params.id!, req.body);
  res.json({ transaction });
}

export async function remove(req: Request, res: Response): Promise<void> {
  await transactionService.remove(getUserId(req), req.params.id!);
  res.status(204).send();
}
