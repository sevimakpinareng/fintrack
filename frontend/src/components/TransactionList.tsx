import type { Transaction } from '../types';
import { formatDate, formatMoney } from '../lib/format';
import styles from './TransactionList.module.css';

interface TransactionListProps {
  transactions: Transaction[];
  categoryNames: Map<string, string>;
  onDelete: (id: string) => void;
  deletingId: string | null;
}

export function TransactionList({
  transactions,
  categoryNames,
  onDelete,
  deletingId,
}: TransactionListProps) {
  if (transactions.length === 0) {
    return (
      <div className={styles.empty}>
        <p className={styles.emptyText}>No transactions yet.</p>
        <p className={styles.emptyHint}>Add your first income or expense to get started.</p>
      </div>
    );
  }

  return (
    <ul className={styles.list}>
      {transactions.map((tx) => {
        const isExpense = tx.type === 'EXPENSE';
        const categoryLabel = tx.categoryId
          ? (categoryNames.get(tx.categoryId) ?? 'Unknown')
          : 'Uncategorized';
        return (
          <li key={tx.id} className={styles.row}>
            <div className={styles.left}>
              <span
                className={styles.dot}
                data-type={tx.type}
                aria-hidden="true"
              />
              <div className={styles.meta}>
                <span className={styles.desc}>
                  {tx.description?.trim() || (isExpense ? 'Expense' : 'Income')}
                </span>
                <span className={styles.sub}>
                  {categoryLabel} · {formatDate(tx.date)}
                </span>
              </div>
            </div>
            <div className={styles.right}>
              <span
                className={`${styles.amount} tabular`}
                data-type={tx.type}
              >
                {isExpense ? '−' : '+'}
                {formatMoney(tx.amount)}
              </span>
              <button
                className={styles.delete}
                onClick={() => onDelete(tx.id)}
                disabled={deletingId === tx.id}
                aria-label="Delete transaction"
                title="Delete"
              >
                {deletingId === tx.id ? '…' : '✕'}
              </button>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
