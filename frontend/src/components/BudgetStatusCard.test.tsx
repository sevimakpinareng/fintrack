import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { BudgetStatus } from '../types';
import { BudgetStatusCard } from './BudgetStatusCard';

const base: BudgetStatus = {
  month: '2026-06',
  monthlyLimit: '1000.00',
  totalSpent: '500.00',
  remaining: '500.00',
  percentageUsed: 50,
  status: 'under',
};

function renderCard(status: BudgetStatus | null) {
  return render(<BudgetStatusCard month="2026-06" status={status} onEdit={vi.fn()} />);
}

describe('BudgetStatusCard', () => {
  it('shows the "under" state with an on-track label and money left', () => {
    const { container } = renderCard(base);
    expect(screen.getByText('On track')).toBeInTheDocument();
    // The card exposes its level via data-status, which drives the green styling.
    expect(container.querySelector('[data-status="under"]')).toBeInTheDocument();
    expect(screen.getByText(/left/)).toBeInTheDocument();
  });

  it('shows the "over" state with a clear over-budget label and amount over', () => {
    const { container } = renderCard({
      ...base,
      totalSpent: '1150.00',
      remaining: '-150.00',
      percentageUsed: 115,
      status: 'over',
    });
    expect(screen.getByText('Over budget')).toBeInTheDocument();
    expect(container.querySelector('[data-status="over"]')).toBeInTheDocument();
    expect(screen.getByText(/over$/)).toBeInTheDocument();
  });

  it('shows the "warning" state at 80%+', () => {
    renderCard({ ...base, totalSpent: '850.00', remaining: '150.00', percentageUsed: 85, status: 'warning' });
    expect(screen.getByText('Approaching limit')).toBeInTheDocument();
  });

  it('prompts to set a budget when none exists', () => {
    renderCard(null);
    expect(screen.getByText(/No budget set/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /set a budget/i })).toBeInTheDocument();
  });
});
