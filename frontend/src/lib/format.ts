// Money arrives from the API as a fixed 2-decimal string ("12.50"). We never
// do arithmetic on it in the client; we only format it for display. Currency
// is EUR with fr-FR grouping, matching the project's French context.
const eur = new Intl.NumberFormat('fr-FR', {
  style: 'currency',
  currency: 'EUR',
});

export function formatMoney(value: string): string {
  // Number() is used purely for display formatting of an already-rounded,
  // 2-decimal value — not for any financial calculation.
  const n = Number(value);
  return Number.isFinite(n) ? eur.format(n) : value;
}

// Sums money strings without ever touching floating point: each "12.50" is
// converted to integer cents, summed, then rendered back to a 2-decimal
// string. Keeps totals exact (no 0.1 + 0.2 drift) before formatting.
function toCents(value: string): number {
  const negative = value.startsWith('-');
  const unsigned = negative ? value.slice(1) : value;
  const [intPart = '0', fracPart = ''] = unsigned.split('.');
  const cents = Number(intPart) * 100 + Number((fracPart + '00').slice(0, 2));
  return negative ? -cents : cents;
}

function fromCents(cents: number): string {
  const negative = cents < 0;
  const abs = Math.abs(cents);
  return `${negative ? '-' : ''}${Math.floor(abs / 100)}.${String(abs % 100).padStart(2, '0')}`;
}

export function sumMoney(values: string[]): string {
  return fromCents(values.reduce((acc, v) => acc + toCents(v), 0));
}

const dateFmt = new Intl.DateTimeFormat('en-GB', {
  day: '2-digit',
  month: 'short',
  year: 'numeric',
});

export function formatDate(iso: string): string {
  const d = new Date(iso);
  return Number.isNaN(d.getTime()) ? iso : dateFmt.format(d);
}

// "YYYY-MM" for the current month, in local time.
export function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

// Half-open ISO range [start of month, start of next month) for filtering.
export function monthDateRange(month: string): { from: string; to: string } {
  const [year, m] = month.split('-').map(Number);
  const from = new Date(year!, m! - 1, 1);
  const to = new Date(year!, m!, 1);
  return { from: from.toISOString(), to: to.toISOString() };
}

// Human label for a "YYYY-MM" month, e.g. "June 2026".
export function formatMonthLabel(month: string): string {
  const [year, m] = month.split('-').map(Number);
  const d = new Date(year!, m! - 1, 1);
  return d.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
}

// Shift a "YYYY-MM" month by a number of months (can be negative).
export function addMonths(month: string, delta: number): string {
  const [year, m] = month.split('-').map(Number);
  const d = new Date(year!, m! - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// Today's date as "YYYY-MM-DD" for date input defaults.
export function todayInput(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate(),
  ).padStart(2, '0')}`;
}
