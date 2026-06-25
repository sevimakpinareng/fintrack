import { Prisma } from '@prisma/client';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockPrisma = {
  budget: {
    findUnique: vi.fn(),
    findMany: vi.fn(),
    upsert: vi.fn(),
    delete: vi.fn(),
  },
  transaction: {
    aggregate: vi.fn(),
    groupBy: vi.fn(),
  },
  category: { findMany: vi.fn() },
};
vi.mock('../../lib/prisma.js', () => ({ prisma: mockPrisma }));

const service = await import('./budgets.service.js');
const D = (v: string | number) => new Prisma.Decimal(v);

beforeEach(() => vi.clearAllMocks());

const budget = { id: 'b1', userId: 'owner', month: '2026-06', monthlyLimit: D('100') };

function withSpent(spent: Prisma.Decimal | null) {
  mockPrisma.budget.findUnique.mockResolvedValue(budget);
  mockPrisma.transaction.aggregate.mockResolvedValue({ _sum: { amount: spent } });
}

describe('budgets.service getStatus', () => {
  it('reports "under" / "warning" / "over" from the spend', async () => {
    withSpent(D('50'));
    expect((await service.getStatus('owner', '2026-06')).status).toBe('under');
    withSpent(D('80'));
    expect((await service.getStatus('owner', '2026-06')).status).toBe('warning');
    withSpent(D('130'));
    const over = await service.getStatus('owner', '2026-06');
    expect(over.status).toBe('over');
    expect(over.remaining).toBe('-30.00');
  });

  it('counts only EXPENSE within the month — income and other months are excluded by the query', async () => {
    withSpent(D('10'));
    await service.getStatus('owner', '2026-06');
    expect(mockPrisma.transaction.aggregate).toHaveBeenCalledWith({
      _sum: { amount: true },
      where: {
        userId: 'owner',
        type: 'EXPENSE',
        date: {
          gte: new Date('2026-06-01T00:00:00.000Z'),
          lt: new Date('2026-07-01T00:00:00.000Z'),
        },
      },
    });
  });

  it('treats a month with no expenses as zero spent', async () => {
    withSpent(null);
    const r = await service.getStatus('owner', '2026-06');
    expect(r.totalSpent).toBe('0.00');
    expect(r.status).toBe('under');
  });
});

describe('budgets.service ownership / isolation', () => {
  it('returns 404 when the user has no budget for that month', async () => {
    mockPrisma.budget.findUnique.mockResolvedValue(null);
    await expect(service.getStatus('owner', '2026-06')).rejects.toMatchObject({ statusCode: 404 });
  });

  it("never returns another user's budget (lookup is scoped by userId)", async () => {
    mockPrisma.budget.findUnique.mockImplementation(({ where }) =>
      Promise.resolve(where.userId_month.userId === 'owner' ? budget : null),
    );
    mockPrisma.transaction.aggregate.mockResolvedValue({ _sum: { amount: D('0') } });

    await expect(service.getStatus('intruder', '2026-06')).rejects.toMatchObject({
      statusCode: 404,
    });
    await expect(service.getStatus('owner', '2026-06')).resolves.toMatchObject({ status: 'under' });
  });
});

describe('budgets.service upsert (one budget per user per month)', () => {
  it('upserts on the composite (userId, month) key', async () => {
    mockPrisma.budget.upsert.mockResolvedValue({ id: 'b1' });
    await service.upsert('owner', '2026-06', { monthlyLimit: 500 });
    expect(mockPrisma.budget.upsert).toHaveBeenCalledWith({
      where: { userId_month: { userId: 'owner', month: '2026-06' } },
      create: { userId: 'owner', month: '2026-06', monthlyLimit: 500 },
      update: { monthlyLimit: 500 },
    });
  });
});
