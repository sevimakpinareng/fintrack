import { formatMoney } from '../lib/format';
import styles from './StatTiles.module.css';

interface StatTilesProps {
  income: string;
  expenses: string;
  net: string;
}

export function StatTiles({ income, expenses, net }: StatTilesProps) {
  const netNegative = net.startsWith('-');
  return (
    <div className={styles.grid}>
      <div className={styles.tile}>
        <span className={styles.label}>Income this month</span>
        <span className={`${styles.value} ${styles.income} tabular`}>{formatMoney(income)}</span>
      </div>
      <div className={styles.tile}>
        <span className={styles.label}>Expenses this month</span>
        <span className={`${styles.value} ${styles.expense} tabular`}>
          {formatMoney(expenses)}
        </span>
      </div>
      <div className={styles.tile}>
        <span className={styles.label}>Net</span>
        <span
          className={`${styles.value} tabular`}
          style={{ color: netNegative ? 'var(--expense)' : 'var(--income)' }}
        >
          {formatMoney(net)}
        </span>
      </div>
    </div>
  );
}
