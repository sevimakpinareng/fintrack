import type {
  AuthResponse,
  Budget,
  BudgetStatus,
  BudgetSummary,
  Category,
  Paginated,
  Transaction,
  TransactionType,
  User,
} from '../../types';
import { ApiError, apiRequest } from './client';

// --- Auth ---
export const authApi = {
  register: (email: string, password: string) =>
    apiRequest<AuthResponse>('/api/auth/register', { method: 'POST', body: { email, password } }),
  login: (email: string, password: string) =>
    apiRequest<AuthResponse>('/api/auth/login', { method: 'POST', body: { email, password } }),
  me: () => apiRequest<{ user: User }>('/api/auth/me'),
};

// --- Categories ---
export const categoryApi = {
  list: () => apiRequest<{ categories: Category[] }>('/api/categories'),
  create: (name: string) =>
    apiRequest<{ category: Category }>('/api/categories', { method: 'POST', body: { name } }),
  remove: (id: string) => apiRequest<void>(`/api/categories/${id}`, { method: 'DELETE' }),
};

// --- Transactions ---
export interface TransactionInput {
  amount: number;
  type: TransactionType;
  description?: string;
  date: string;
  categoryId?: string;
}

export interface TransactionFilters {
  type?: TransactionType;
  categoryId?: string;
  from?: string;
  to?: string;
  page?: number;
  pageSize?: number;
  sort?: 'asc' | 'desc';
}

export const transactionApi = {
  list: (filters: TransactionFilters = {}) => {
    const params = new URLSearchParams();
    for (const [key, value] of Object.entries(filters)) {
      if (value !== undefined) params.set(key, String(value));
    }
    const query = params.toString();
    return apiRequest<Paginated<Transaction>>(`/api/transactions${query ? `?${query}` : ''}`);
  },
  create: (input: TransactionInput) =>
    apiRequest<{ transaction: Transaction }>('/api/transactions', { method: 'POST', body: input }),
  remove: (id: string) => apiRequest<void>(`/api/transactions/${id}`, { method: 'DELETE' }),
};

// --- Budgets ---
export const budgetApi = {
  list: () => apiRequest<{ budgets: Budget[] }>('/api/budgets'),
  upsert: (month: string, monthlyLimit: number) =>
    apiRequest<{ budget: Budget }>(`/api/budgets/${month}`, {
      method: 'PUT',
      body: { monthlyLimit },
    }),
  // Returns null when no budget is set for the month (so the UI can prompt).
  status: (month: string) =>
    apiRequest<BudgetStatus>(`/api/budgets/${month}`, { allow404: true }).catch(nullOn404),
  summary: (month: string) =>
    apiRequest<BudgetSummary>(`/api/budgets/${month}/summary`, { allow404: true }).catch(nullOn404),
  remove: (month: string) => apiRequest<void>(`/api/budgets/${month}`, { method: 'DELETE' }),
};

function nullOn404(err: unknown): null {
  if (err instanceof ApiError && err.status === 404) return null;
  throw err;
}
