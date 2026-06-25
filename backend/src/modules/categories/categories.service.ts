import { Prisma } from '@prisma/client';
import { conflict, notFound } from '../../lib/errors.js';
import { prisma } from '../../lib/prisma.js';
import type { CreateCategoryInput, UpdateCategoryInput } from './categories.schema.js';

// Confirms a category exists AND belongs to the user. Returns 404 (never 403)
// so we don't reveal whether someone else's category id exists.
async function assertOwned(userId: string, id: string) {
  const category = await prisma.category.findFirst({ where: { id, userId } });
  if (!category) throw notFound('Category not found');
  return category;
}

// Case-insensitive duplicate check, optionally excluding a category id (for rename).
async function findDuplicateName(userId: string, name: string, excludeId?: string) {
  return prisma.category.findFirst({
    where: {
      userId,
      name: { equals: name, mode: 'insensitive' },
      ...(excludeId ? { NOT: { id: excludeId } } : {}),
    },
  });
}

export async function list(userId: string) {
  return prisma.category.findMany({
    where: { userId },
    orderBy: { name: 'asc' },
  });
}

export async function create(userId: string, { name }: CreateCategoryInput) {
  if (await findDuplicateName(userId, name)) {
    throw conflict('A category with this name already exists');
  }

  try {
    return await prisma.category.create({ data: { name, userId } });
  } catch (err) {
    // Guard against a race that slips past the check above; translate the raw
    // Prisma unique-constraint error into a clean 409.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === 'P2002') {
      throw conflict('A category with this name already exists');
    }
    throw err;
  }
}

export async function rename(userId: string, id: string, { name }: UpdateCategoryInput) {
  await assertOwned(userId, id);

  if (await findDuplicateName(userId, name, id)) {
    throw conflict('A category with this name already exists');
  }

  return prisma.category.update({ where: { id }, data: { name } });
}

export async function remove(userId: string, id: string) {
  await assertOwned(userId, id);
  // Deletion policy: transactions are NOT deleted. The schema's onDelete:
  // SetNull leaves them "uncategorized" (categoryId = null).
  await prisma.category.delete({ where: { id } });
}
