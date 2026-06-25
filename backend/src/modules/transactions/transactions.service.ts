import type { Prisma } from '@prisma/client';
import { notFound } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import type {
  CreateTransactionInput,
  ListTransactionsQuery,
  UpdateTransactionInput,
} from './transactions.schema.js';

// Verifies a category belongs to the user before linking a transaction to it,
// so users can't reference (or probe for) another user's categories.
async function assertCategoryOwned(userId: string, categoryId: string) {
  const category = await prisma.category.findFirst({ where: { id: categoryId, userId } });
  if (!category) throw notFound('Category not found');
}

// Confirms a transaction exists AND belongs to the user; 404 either way.
async function findOwned(userId: string, id: string) {
  const tx = await prisma.transaction.findFirst({ where: { id, userId } });
  if (!tx) throw notFound('Transaction not found');
  return tx;
}

export async function create(userId: string, data: CreateTransactionInput) {
  if (data.categoryId) {
    await assertCategoryOwned(userId, data.categoryId);
  }
  return prisma.transaction.create({ data: { ...data, userId } });
}

export async function getOne(userId: string, id: string) {
  return findOwned(userId, id);
}

export async function list(userId: string, query: ListTransactionsQuery) {
  const where: Prisma.TransactionWhereInput = { userId };

  if (query.type) where.type = query.type;
  if (query.categoryId) where.categoryId = query.categoryId;
  if (query.from || query.to) {
    where.date = {
      ...(query.from ? { gte: query.from } : {}),
      ...(query.to ? { lte: query.to } : {}),
    };
  }

  const { page, pageSize, sort } = query;

  const [items, total] = await Promise.all([
    prisma.transaction.findMany({
      where,
      orderBy: { date: sort },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.transaction.count({ where }),
  ]);

  return {
    items,
    pagination: {
      page,
      pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
}

export async function update(userId: string, id: string, data: UpdateTransactionInput) {
  await findOwned(userId, id); // ownership/existence check → 404 if not theirs
  if (data.categoryId) {
    await assertCategoryOwned(userId, data.categoryId);
  }
  return prisma.transaction.update({ where: { id }, data });
}

export async function remove(userId: string, id: string) {
  await findOwned(userId, id);
  await prisma.transaction.delete({ where: { id } });
}
