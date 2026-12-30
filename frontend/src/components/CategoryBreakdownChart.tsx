import type { CategoryBreakdownItem } from '../types';
import { formatMoney } from '../lib/format';
import { PieChartIcon } from './ui/Icons';
import styles from './CategoryBreakdownChart.module.css';

interface ChartProps {
  breakdown: CategoryBreakdownItem[];
}

// A hand-built ranked bar list rather than a dropped-in chart-library
// widget — rank numerals, animated fill bars, the percentage of total as
// a large figure. Reads as considered, not templated.
export function CategoryBreakdownChart({ breakdown }: ChartProps) {
  if (breakdown.length === 0) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon} aria-hidden="true">
          <PieChartIcon width={24} height={24} />
        </div>
        <p className={styles.emptyText}>No expenses recorded this month yet.</p>
        <p className={styles.emptyHint}>Add an expense to see your spending breakdown.</p>
      </div>
    );
  }

  const data = breakdown.map((b) => ({ name: b.category, value: Number(b.total) }));
  const total = data.reduce((sum, d) => sum + d.value, 0);
  const max = Math.max(...data.map((d) => d.value));

  return (
    <ul className={styles.list}>
      {data.map((d, i) => {
        const pct = total > 0 ? Math.round((d.value / total) * 100) : 0;
        const barWidth = max > 0 ? Math.max((d.value / max) * 100, 3) : 0;
        return (
          <li key={d.name} className={styles.row}>
            <span className={styles.rank}>{String(i + 1).padStart(2, '0')}</span>
            <div className={styles.main}>
              <div className={styles.rowTop}>
                <span className={styles.name}>{d.name}</span>
                <span className={`${styles.amount} tabular`}>{formatMoney(String(d.value))}</span>
              </div>
              <div className={styles.barTrack}>
                <div
                  className={styles.barFill}
                  style={{ width: `${barWidth}%`, transitionDelay: `${i * 40}ms` }}
                />
              </div>
            </div>
            <span className={`${styles.pct} tabular`}>{pct}%</span>
          </li>
        );
      })}
    </ul>
  );
}
