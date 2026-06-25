import { Prisma } from '@prisma/client';
import { notFound } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import { buildStatus, monthRange } from './budgets.logic.js';
import type { UpsertBudgetInput } from './budgets.schema.js';

// PUT semantics: setting a budget for a month is idempotent. The composite
// unique key (userId, month) guarantees one budget per user per month.
export async function upsert(userId: string, month: string, { monthlyLimit }: UpsertBudgetInput) {
  return prisma.budget.upsert({
    where: { userId_month: { userId, month } },
    create: { userId, month, monthlyLimit },
    update: { monthlyLimit },
  });
}

export async function list(userId: string) {
  return prisma.budget.findMany({
    where: { userId },
    orderBy: { month: 'desc' },
  });
}

// Looked up by the (userId, month) composite key, so a user can never reach
// another user's budget. Missing → 404 (consistent with the rest of the API).
async function findOwned(userId: string, month: string) {
  const budget = await prisma.budget.findUnique({
    where: { userId_month: { userId, month } },
  });
  if (!budget) throw notFound('No budget set for this month');
  return budget;
}

// Sum of EXPENSE transactions in the month. Income is excluded by the type
// filter; other months by the half-open date range.
async function sumExpenses(userId: string, month: string): Promise<Prisma.Decimal> {
  const { start, end } = monthRange(month);
  const aggregate = await prisma.transaction.aggregate({
    _sum: { amount: true },
    where: { userId, type: 'EXPENSE', date: { gte: start, lt: end } },
  });
  return aggregate._sum.amount ?? new Prisma.Decimal(0);
}

export async function getStatus(userId: string, month: string) {
  const budget = await findOwned(userId, month);
  const spent = await sumExpenses(userId, month);
  return { month, ...buildStatus(budget.monthlyLimit, spent) };
}

// Status plus a per-category spending breakdown, for the dashboard chart.
export async function getSummary(userId: string, month: string) {
  const status = await getStatus(userId, month);
  const { start, end } = monthRange(month);

  const grouped = await prisma.transaction.groupBy({
    by: ['categoryId'],
    where: { userId, type: 'EXPENSE', date: { gte: start, lt: end } },
    _sum: { amount: true },
  });

  const categoryIds = grouped
    .map((g) => g.categoryId)
    .filter((id): id is string => id !== null);

  const categories = categoryIds.length
    ? await prisma.category.findMany({ where: { id: { in: categoryIds }, userId } })
    : [];
  const nameById = new Map(categories.map((c) => [c.id, c.name]));

  const breakdown = grouped
    .map((g) => ({
      categoryId: g.categoryId,
      category: g.categoryId ? (nameById.get(g.categoryId) ?? 'Unknown') : 'Uncategorized',
      total: (g._sum.amount ?? new Prisma.Decimal(0)).toFixed(2),
    }))
    .sort((a, b) => Number(b.total) - Number(a.total));

  return { ...status, breakdown };
}

export async function remove(userId: string, month: string) {
  const budget = await findOwned(userId, month);
  await prisma.budget.delete({ where: { id: budget.id } });
}
