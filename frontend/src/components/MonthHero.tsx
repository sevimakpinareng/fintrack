import { formatMoney } from '../lib/format';
import { ChevronLeftIcon, ChevronRightIcon } from './ui/Icons';
import styles from './MonthHero.module.css';

interface MonthHeroProps {
  monthLabel: string;
  isCurrentMonth: boolean;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  income: string;
  expenses: string;
  net: string;
  action?: React.ReactNode;
}

// The page's masthead: the month treated as an oversized editorial headline,
// the net figure as the single dominant number on the page — not three
// equal boxes competing for attention. Income/expense are secondary,
// ledger-style, read left to right beneath it.
export function MonthHero({
  monthLabel,
  isCurrentMonth,
  onPrev,
  onNext,
  onToday,
  income,
  expenses,
  net,
  action,
}: MonthHeroProps) {
  const netNegative = net.startsWith('-');

  return (
    <div className={styles.hero}>
      <div className={styles.top}>
        <div className={styles.monthNav}>
          <button className={styles.navBtn} onClick={onPrev} aria-label="Previous month">
            <ChevronLeftIcon width={15} height={15} />
          </button>
          <span className={styles.eyebrow}>
            {monthLabel}
            {!isCurrentMonth && (
              <button className={styles.todayLink} onClick={onToday}>
                Jump to today
              </button>
            )}
          </span>
          <button className={styles.navBtn} onClick={onNext} aria-label="Next month">
            <ChevronRightIcon width={15} height={15} />
          </button>
        </div>
        {action}
      </div>

      <div className={styles.figures}>
        <div className={styles.netBlock}>
          <span className={styles.netLabel}>Net this month</span>
          <span
            className={`${styles.netValue} tabular`}
            data-negative={netNegative}
          >
            {formatMoney(net)}
          </span>
        </div>

        <div className={styles.sub}>
          <div className={styles.subItem}>
            <span className={styles.subLabel}>Income</span>
            <span className={`${styles.subValue} ${styles.income} tabular`}>
              {formatMoney(income)}
            </span>
          </div>
          <div className={styles.rule} aria-hidden="true" />
          <div className={styles.subItem}>
            <span className={styles.subLabel}>Expenses</span>
            <span className={`${styles.subValue} ${styles.expense} tabular`}>
              {formatMoney(expenses)}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
