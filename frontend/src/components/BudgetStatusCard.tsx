import type { BudgetStatus, BudgetStatusLevel } from '../types';
import { formatMoney, formatMonthLabel } from '../lib/format';
import { Button } from './ui/Button';
import styles from './BudgetStatusCard.module.css';

interface BudgetStatusCardProps {
  month: string;
  status: BudgetStatus | null;
  onEdit: () => void;
}

const STATUS_META: Record<BudgetStatusLevel, { label: string; message: string }> = {
  under: { label: 'On track', message: 'Your spending is within budget.' },
  warning: {
    label: 'Approaching limit',
    message: "You've used 80% or more of this month's budget.",
  },
  over: { label: 'Over budget', message: "You've exceeded this month's budget." },
};

// A full-width ledger line rather than a boxed widget — the budget read as
// part of the page's flow, not a card competing with the others.
export function BudgetStatusCard({ month, status, onEdit }: BudgetStatusCardProps) {
  if (!status) {
    return (
      <div className={styles.row} data-status="none">
        <div className={styles.label}>
          <span className={styles.eyebrow}>Monthly budget — {formatMonthLabel(month)}</span>
          <p className={styles.emptyText}>No budget set for this month yet.</p>
        </div>
        <Button variant="secondary" onClick={onEdit}>
          Set a budget
        </Button>
      </div>
    );
  }

  const meta = STATUS_META[status.status];
  const barWidth = Math.min(status.percentageUsed, 100);
  const remainingNegative = status.remaining.startsWith('-');

  return (
    <div className={styles.row} data-status={status.status}>
      <div className={styles.label}>
        <span className={styles.eyebrow}>
          Monthly budget — {formatMonthLabel(month)}
          <span className={styles.pill} data-status={status.status}>
            {meta.label}
          </span>
        </span>

        <div className={styles.meterLine}>
          <span className={`${styles.spentValue} tabular`}>{formatMoney(status.totalSpent)}</span>
          <span className={styles.spentOf}>of {formatMoney(status.monthlyLimit)}</span>
          <span className={styles.percent} data-status={status.status}>
            {status.percentageUsed}%
          </span>
        </div>

        <div
          className={styles.track}
          role="progressbar"
          aria-valuenow={status.percentageUsed}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`Budget usage: ${status.percentageUsed}%`}
        >
          <div className={styles.fill} data-status={status.status} style={{ width: `${barWidth}%` }} />
        </div>

        <div className={styles.footer}>
          <span className={styles.message} data-status={status.status}>
            {meta.message}
          </span>
          <span className={`${styles.remaining} tabular`} data-negative={remainingNegative}>
            {remainingNegative
              ? `${formatMoney(status.remaining.slice(1))} over`
              : `${formatMoney(status.remaining)} left`}
          </span>
        </div>
      </div>
      <Button variant="secondary" onClick={onEdit}>
        Edit
      </Button>
    </div>
  );
}
