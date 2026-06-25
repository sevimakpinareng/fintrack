import { Prisma } from '@prisma/client';
import { describe, expect, it } from 'vitest';
import { buildStatus, monthRange } from './budgets.logic.js';

const D = (v: string | number) => new Prisma.Decimal(v);

describe('buildStatus thresholds', () => {
  it('is "under" below 80% of the limit', () => {
    const s = buildStatus(D(100), D(50));
    expect(s.status).toBe('under');
    expect(s.percentageUsed).toBe(50);
    expect(s.remaining).toBe('50.00');
  });

  it('is "warning" exactly at 80%', () => {
    const s = buildStatus(D(100), D(80));
    expect(s.status).toBe('warning');
    expect(s.percentageUsed).toBe(80);
  });

  it('is "warning" between 80% and 100% (inclusive of the limit)', () => {
    expect(buildStatus(D(100), D(95)).status).toBe('warning');
    expect(buildStatus(D(100), D(100)).status).toBe('warning');
  });

  it('is "over" only when spending exceeds the limit', () => {
    const s = buildStatus(D(100), D(120));
    expect(s.status).toBe('over');
    expect(s.remaining).toBe('-20.00');
    expect(s.percentageUsed).toBe(120);
  });
});

describe('buildStatus decimal precision', () => {
  it('adds 0.1 + 0.2 to exactly 0.30 (no float drift)', () => {
    const spent = D('0.1').plus(D('0.2'));
    const s = buildStatus(D('1.00'), spent);
    expect(s.totalSpent).toBe('0.30');
    expect(s.remaining).toBe('0.70');
  });
});

describe('monthRange', () => {
  it('spans inclusive start to exclusive next-month start, in UTC', () => {
    const { start, end } = monthRange('2026-06');
    expect(start.toISOString()).toBe('2026-06-01T00:00:00.000Z');
    expect(end.toISOString()).toBe('2026-07-01T00:00:00.000Z');
  });

  it('rolls December over into the next year', () => {
    expect(monthRange('2026-12').end.toISOString()).toBe('2027-01-01T00:00:00.000Z');
  });
});
