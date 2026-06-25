// Mirrors the shapes returned by the FinTrack backend API.
// Money fields arrive as strings (e.g. "12.50") to preserve Decimal precision.

export type TransactionType = 'INCOME' | 'EXPENSE';
export type BudgetStatusLevel = 'under' | 'warning' | 'over';

export interface User {
  id: string;
  email: string;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  userId: string;
}

export interface Transaction {
  id: string;
  amount: string; // Decimal as string
  type: TransactionType;
  description: string | null;
  date: string; // ISO
  categoryId: string | null;
  userId: string;
  createdAt: string;
}

export interface Budget {
  id: string;
  monthlyLimit: string; // Decimal as string
  month: string; // "YYYY-MM"
  createdAt: string;
  updatedAt: string;
  userId: string;
}

export interface BudgetStatus {
  month: string;
  monthlyLimit: string;
  totalSpent: string;
  remaining: string;
  percentageUsed: number;
  status: BudgetStatusLevel;
}

export interface CategoryBreakdownItem {
  categoryId: string | null;
  category: string;
  total: string;
}

export interface BudgetSummary extends BudgetStatus {
  breakdown: CategoryBreakdownItem[];
}

export interface Paginated<T> {
  items: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface AuthResponse {
  user: User;
  token: string;
}
