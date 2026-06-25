import { useCallback, useEffect, useMemo, useState } from 'react';
import type { BudgetSummary, Category, CategoryBreakdownItem, Transaction } from '../types';
import { budgetApi, transactionApi, categoryApi } from '../lib/api/endpoints';
import { addMonths, currentMonth, formatMonthLabel, monthDateRange, sumMoney } from '../lib/format';
import { Layout } from '../components/Layout';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Spinner } from '../components/ui/Spinner';
import { BudgetStatusCard } from '../components/BudgetStatusCard';
import { CategoryBreakdownChart } from '../components/CategoryBreakdownChart';
import { StatTiles } from '../components/StatTiles';
import { TransactionList } from '../components/TransactionList';
import { AddTransactionModal } from '../components/AddTransactionModal';
import { SetBudgetModal } from '../components/SetBudgetModal';
import { ManageCategoriesModal } from '../components/ManageCategoriesModal';
import styles from './Dashboard.module.css';

type ModalKind = 'add' | 'budget' | 'categories' | null;

// When no budget is set, the summary endpoint 404s, so we still want a chart:
// derive the per-category expense breakdown from the month's transactions.
function deriveBreakdown(
  transactions: Transaction[],
  categoryNames: Map<string, string>,
): CategoryBreakdownItem[] {
  const groups = new Map<string, { name: string; amounts: string[] }>();
  for (const tx of transactions) {
    if (tx.type !== 'EXPENSE') continue;
    const key = tx.categoryId ?? 'none';
    const name = tx.categoryId ? (categoryNames.get(tx.categoryId) ?? 'Unknown') : 'Uncategorized';
    const group = groups.get(key) ?? { name, amounts: [] };
    group.amounts.push(tx.amount);
    groups.set(key, group);
  }
  return [...groups.entries()]
    .map(([key, g]) => ({
      categoryId: key === 'none' ? null : key,
      category: g.name,
      total: sumMoney(g.amounts),
    }))
    .sort((a, b) => Number(b.total) - Number(a.total));
}

export default function Dashboard() {
  const [month, setMonth] = useState(currentMonth());
  const [categories, setCategories] = useState<Category[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [summary, setSummary] = useState<BudgetSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(false);
  const [modal, setModal] = useState<ModalKind>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setLoadError(false);
    const { from, to } = monthDateRange(month);
    try {
      const [cats, txPage, sum] = await Promise.all([
        categoryApi.list(),
        transactionApi.list({ from, to, sort: 'desc', pageSize: 100 }),
        budgetApi.summary(month),
      ]);
      setCategories(cats.categories);
      setTransactions(txPage.items);
      setSummary(sum);
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }, [month]);

  useEffect(() => {
    void load();
  }, [load]);

  const categoryNames = useMemo(
    () => new Map(categories.map((c) => [c.id, c.name])),
    [categories],
  );

  const totals = useMemo(() => {
    const income = sumMoney(
      transactions.filter((t) => t.type === 'INCOME').map((t) => t.amount),
    );
    const expenses = sumMoney(
      transactions.filter((t) => t.type === 'EXPENSE').map((t) => t.amount),
    );
    const net = sumMoney([income, `-${expenses}`]);
    return { income, expenses, net };
  }, [transactions]);

  // Prefer the server-computed breakdown; fall back to a client-derived one.
  const breakdown = summary?.breakdown ?? deriveBreakdown(transactions, categoryNames);

  async function handleDelete(id: string) {
    setDeletingId(id);
    try {
      await transactionApi.remove(id);
      await load();
    } finally {
      setDeletingId(null);
    }
  }

  return (
    <Layout
      actions={
        <Button onClick={() => setModal('add')}>
          <span aria-hidden="true">＋</span> Add transaction
        </Button>
      }
    >
      <div className={styles.monthBar}>
        <button
          className={styles.monthNav}
          onClick={() => setMonth((m) => addMonths(m, -1))}
          aria-label="Previous month"
        >
          ‹
        </button>
        <h1 className={styles.monthTitle}>{formatMonthLabel(month)}</h1>
        <button
          className={styles.monthNav}
          onClick={() => setMonth((m) => addMonths(m, 1))}
          aria-label="Next month"
        >
          ›
        </button>
        {month !== currentMonth() && (
          <button className={styles.todayBtn} onClick={() => setMonth(currentMonth())}>
            Today
          </button>
        )}
      </div>

      {loadError ? (
        <Card>
          <div className={styles.errorState}>
            <p className={styles.errorTitle}>Couldn't load your data</p>
            <p className={styles.errorHint}>
              Make sure the backend API is running, then try again.
            </p>
            <Button onClick={() => void load()}>Retry</Button>
          </div>
        </Card>
      ) : loading ? (
        <div className={styles.loading}>
          <Spinner size={28} />
        </div>
      ) : (
        <div className={styles.grid}>
          <div className={styles.stats}>
            <StatTiles income={totals.income} expenses={totals.expenses} net={totals.net} />
          </div>

          <div className={styles.budget}>
            <BudgetStatusCard
              month={month}
              status={summary}
              onEdit={() => setModal('budget')}
            />
          </div>

          <div className={styles.chart}>
            <Card
              title="Spending by category"
              action={
                <Button variant="ghost" onClick={() => setModal('categories')}>
                  Manage
                </Button>
              }
            >
              <CategoryBreakdownChart breakdown={breakdown} />
            </Card>
          </div>

          <div className={styles.transactions}>
            <Card title="Recent transactions">
              <TransactionList
                transactions={transactions}
                categoryNames={categoryNames}
                onDelete={handleDelete}
                deletingId={deletingId}
              />
            </Card>
          </div>
        </div>
      )}

      <AddTransactionModal
        open={modal === 'add'}
        categories={categories}
        onClose={() => setModal(null)}
        onCreated={load}
      />
      <SetBudgetModal
        open={modal === 'budget'}
        month={month}
        currentLimit={summary?.monthlyLimit}
        onClose={() => setModal(null)}
        onSaved={load}
      />
      <ManageCategoriesModal
        open={modal === 'categories'}
        categories={categories}
        onClose={() => setModal(null)}
        onChanged={load}
      />
    </Layout>
  );
}
