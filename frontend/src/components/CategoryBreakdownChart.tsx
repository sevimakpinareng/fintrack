import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import type { CategoryBreakdownItem } from '../types';
import { formatMoney } from '../lib/format';
import styles from './CategoryBreakdownChart.module.css';

const PALETTE = [
  'var(--chart-1)',
  'var(--chart-2)',
  'var(--chart-3)',
  'var(--chart-4)',
  'var(--chart-5)',
  'var(--chart-6)',
  'var(--chart-7)',
  'var(--chart-8)',
];

interface ChartProps {
  breakdown: CategoryBreakdownItem[];
}

export function CategoryBreakdownChart({ breakdown }: ChartProps) {
  if (breakdown.length === 0) {
    return (
      <div className={styles.empty}>
        <div className={styles.emptyIcon} aria-hidden="true">
          📊
        </div>
        <p className={styles.emptyText}>No expenses recorded this month yet.</p>
        <p className={styles.emptyHint}>Add an expense to see your spending breakdown.</p>
      </div>
    );
  }

  // Number() here is for chart geometry only — the underlying values stay strings.
  const data = breakdown.map((b) => ({ name: b.category, value: Number(b.total) }));

  return (
    <div className={styles.wrap}>
      <ResponsiveContainer width="100%" height={260}>
        <PieChart>
          <Pie
            data={data}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={62}
            outerRadius={96}
            paddingAngle={2}
            stroke="var(--surface)"
            strokeWidth={2}
          >
            {data.map((_, i) => (
              <Cell key={i} fill={PALETTE[i % PALETTE.length]} />
            ))}
          </Pie>
          <Tooltip
            formatter={(value: number) => formatMoney(String(value))}
            contentStyle={{
              borderRadius: 10,
              border: '1px solid var(--border)',
              boxShadow: 'var(--shadow-md)',
              fontSize: 13,
            }}
          />
          <Legend
            verticalAlign="bottom"
            height={36}
            iconType="circle"
            formatter={(value: string) => <span className={styles.legend}>{value}</span>}
          />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}
