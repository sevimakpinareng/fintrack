import { describe, expect, it } from 'vitest';
import {
  createTransactionSchema,
  listTransactionsQuerySchema,
} from './transactions.schema.js';

describe('createTransactionSchema', () => {
  const base = { amount: 12.5, type: 'EXPENSE', date: '2026-06-25' };

  it('accepts a valid expense and coerces the date', () => {
    const result = createTransactionSchema.parse(base);
    expect(result.amount).toBe(12.5);
    expect(result.type).toBe('EXPENSE');
    expect(result.date).toBeInstanceOf(Date);
  });

  it('rejects an unknown type', () => {
    expect(createTransactionSchema.safeParse({ ...base, type: 'TRANSFER' }).success).toBe(false);
  });

  it('rejects a negative or zero amount', () => {
    expect(createTransactionSchema.safeParse({ ...base, amount: -5 }).success).toBe(false);
    expect(createTransactionSchema.safeParse({ ...base, amount: 0 }).success).toBe(false);
  });

  it('rejects an invalid date string', () => {
    expect(createTransactionSchema.safeParse({ ...base, date: 'not-a-date' }).success).toBe(false);
  });

  it('rejects a non-uuid categoryId', () => {
    expect(createTransactionSchema.safeParse({ ...base, categoryId: 'abc' }).success).toBe(false);
  });
});

describe('listTransactionsQuerySchema', () => {
  it('applies sensible defaults', () => {
    const q = listTransactionsQuerySchema.parse({});
    expect(q).toMatchObject({ page: 1, pageSize: 20, sort: 'desc' });
  });

  it('coerces numeric/date params from strings', () => {
    const q = listTransactionsQuerySchema.parse({ page: '2', pageSize: '50', from: '2026-01-01' });
    expect(q.page).toBe(2);
    expect(q.pageSize).toBe(50);
    expect(q.from).toBeInstanceOf(Date);
  });

  it('rejects a pageSize above the cap', () => {
    expect(listTransactionsQuerySchema.safeParse({ pageSize: '1000' }).success).toBe(false);
  });
});
