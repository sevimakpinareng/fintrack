import { beforeEach, describe, expect, it, vi } from 'vitest';

// A tiny in-memory Prisma fake that honours the parts of `where` the service
// relies on (userId scoping, equality filters, date ranges). This lets the
// scoping/filter tests exercise real query-building logic without a database.
const { store, prisma } = vi.hoisted(() => {
  let seq = 0;
  const store = {
    categories: [] as Array<Record<string, unknown>>,
    transactions: [] as Array<Record<string, unknown>>,
  };

  const matches = (row: Record<string, unknown>, where?: Record<string, unknown>): boolean => {
    if (!where) return true;
    for (const [key, value] of Object.entries(where)) {
      if (value == null) continue;
      if (key === 'date' && typeof value === 'object') {
        const range = value as { gte?: Date; lte?: Date };
        if (range.gte && (row.date as Date) < range.gte) return false;
        if (range.lte && (row.date as Date) > range.lte) return false;
      } else if (row[key] !== value) {
        return false;
      }
    }
    return true;
  };

  const prisma = {
    category: {
      findFirst: async ({ where }: { where: Record<string, unknown> }) =>
        store.categories.find((c) => matches(c, where)) ?? null,
    },
    transaction: {
      create: async ({ data }: { data: Record<string, unknown> }) => {
        const row = { id: `tx_${++seq}`, ...data };
        store.transactions.push(row);
        return row;
      },
      findFirst: async ({ where }: { where: Record<string, unknown> }) =>
        store.transactions.find((t) => matches(t, where)) ?? null,
      findMany: async ({
        where,
        orderBy,
        skip = 0,
        take,
      }: {
        where?: Record<string, unknown>;
        orderBy?: { date: 'asc' | 'desc' };
        skip?: number;
        take?: number;
      }) => {
        let rows = store.transactions.filter((t) => matches(t, where));
        if (orderBy?.date) {
          rows = [...rows].sort((a, b) => {
            const diff = (a.date as Date).getTime() - (b.date as Date).getTime();
            return orderBy.date === 'asc' ? diff : -diff;
          });
        }
        return rows.slice(skip, take != null ? skip + take : undefined);
      },
      count: async ({ where }: { where?: Record<string, unknown> }) =>
        store.transactions.filter((t) => matches(t, where)).length,
      update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
        const row = store.transactions.find((t) => t.id === where.id)!;
        Object.assign(row, data);
        return row;
      },
      delete: async ({ where }: { where: { id: string } }) => {
        const i = store.transactions.findIndex((t) => t.id === where.id);
        store.transactions.splice(i, 1);
      },
    },
  };

  return { store, prisma };
});

vi.mock('../../lib/prisma.js', () => ({ prisma }));

const service = await import('./transactions.service.js');

const date = (iso: string) => new Date(iso);

beforeEach(() => {
  store.categories.length = 0;
  store.transactions.length = 0;
});

describe('transactions.service create + ownership', () => {
  it('creates a transaction linked to a category the user owns', async () => {
    store.categories.push({ id: 'catA', userId: 'userA', name: 'Food' });

    const tx = await service.create('userA', {
      amount: 20,
      type: 'EXPENSE',
      date: date('2026-06-01'),
      categoryId: 'catA',
    });

    expect(tx.id).toBeDefined();
    expect(store.transactions).toHaveLength(1);
  });

  it("rejects linking a transaction to another user's category (404)", async () => {
    store.categories.push({ id: 'catA', userId: 'userA', name: 'Food' });

    await expect(
      service.create('userB', {
        amount: 20,
        type: 'EXPENSE',
        date: date('2026-06-01'),
        categoryId: 'catA',
      }),
    ).rejects.toMatchObject({ statusCode: 404 });
    expect(store.transactions).toHaveLength(0);
  });
});

describe('transactions.service scoping', () => {
  beforeEach(() => {
    store.transactions.push(
      { id: 't1', userId: 'userA', amount: 10, type: 'EXPENSE', date: date('2026-06-01') },
      { id: 't2', userId: 'userB', amount: 99, type: 'EXPENSE', date: date('2026-06-02') },
    );
  });

  it("list only returns the authenticated user's transactions", async () => {
    const { items } = await service.list('userA', {
      page: 1,
      pageSize: 20,
      sort: 'desc',
    });
    expect(items).toHaveLength(1);
    expect(items[0]!.id).toBe('t1');
  });

  it("getOne returns 404 for another user's transaction id", async () => {
    await expect(service.getOne('userB', 't1')).rejects.toMatchObject({ statusCode: 404 });
    await expect(service.getOne('userA', 't1')).resolves.toMatchObject({ id: 't1' });
  });
});

describe('transactions.service list filters + pagination', () => {
  beforeEach(() => {
    store.transactions.push(
      { id: 'i1', userId: 'u', amount: 5, type: 'INCOME', date: date('2026-01-10') },
      { id: 'e1', userId: 'u', amount: 5, type: 'EXPENSE', date: date('2026-02-10') },
      { id: 'e2', userId: 'u', amount: 5, type: 'EXPENSE', date: date('2026-03-10') },
      { id: 'e3', userId: 'u', amount: 5, type: 'EXPENSE', date: date('2026-04-10') },
    );
  });

  it('filters by type', async () => {
    const { items, pagination } = await service.list('u', {
      type: 'EXPENSE',
      page: 1,
      pageSize: 20,
      sort: 'asc',
    });
    expect(items.map((t) => t.id)).toEqual(['e1', 'e2', 'e3']);
    expect(pagination.total).toBe(3);
  });

  it('filters by date range', async () => {
    const { items } = await service.list('u', {
      from: date('2026-02-01'),
      to: date('2026-03-31'),
      page: 1,
      pageSize: 20,
      sort: 'asc',
    });
    expect(items.map((t) => t.id)).toEqual(['e1', 'e2']);
  });

  it('paginates and reports totals', async () => {
    const { items, pagination } = await service.list('u', {
      page: 1,
      pageSize: 2,
      sort: 'asc',
    });
    expect(items).toHaveLength(2);
    expect(pagination).toMatchObject({ page: 1, pageSize: 2, total: 4, totalPages: 2 });
  });
});
