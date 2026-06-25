import { Prisma } from '@prisma/client';

export type BudgetStatus = 'under' | 'warning' | 'over';

export interface ComputedStatus {
  monthlyLimit: string;
  totalSpent: string;
  remaining: string;
  percentageUsed: number;
  status: BudgetStatus;
}

// Warning once spending reaches this fraction of the limit.
const WARNING_RATIO = new Prisma.Decimal('0.8');

// All money math uses Prisma.Decimal (decimal.js under the hood) so sums like
// 0.1 + 0.2 are exact and never drift the way binary floats do.
export function buildStatus(limit: Prisma.Decimal, spent: Prisma.Decimal): ComputedStatus {
  const remaining = limit.minus(spent);

  let status: BudgetStatus = 'under';
  if (spent.gt(limit)) {
    status = 'over';
  } else if (spent.gte(limit.times(WARNING_RATIO))) {
    status = 'warning';
  }

  // limit is always positive (enforced by zod), so the division is safe.
  const percentageUsed = Math.round(spent.div(limit).times(100).toNumber());

  return {
    monthlyLimit: limit.toFixed(2),
    totalSpent: spent.toFixed(2),
    remaining: remaining.toFixed(2),
    percentageUsed,
    status,
  };
}

// Half-open range for a "YYYY-MM" month: [start of month, start of next month).
// Built in UTC so the boundaries are deterministic regardless of server TZ.
export function monthRange(month: string): { start: Date; end: Date } {
  const [yearPart, monthPart] = month.split('-');
  const year = Number(yearPart);
  const monthIndex = Number(monthPart) - 1; // 0-based for Date.UTC

  return {
    start: new Date(Date.UTC(year, monthIndex, 1)),
    end: new Date(Date.UTC(year, monthIndex + 1, 1)),
  };
}
