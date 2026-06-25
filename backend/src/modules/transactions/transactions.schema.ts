import { z } from 'zod';

// Decimal(12,2) in the DB → 10 integer digits, 2 decimals. Cap the input so
// amounts that wouldn't fit are rejected with a clean validation error.
const MAX_AMOUNT = 9_999_999_999.99;

const amount = z
  .number({ invalid_type_error: 'Amount must be a number' })
  .positive('Amount must be greater than zero')
  .max(MAX_AMOUNT, 'Amount is too large');

const type = z.enum(['INCOME', 'EXPENSE'], {
  errorMap: () => ({ message: 'Type must be INCOME or EXPENSE' }),
});

export const createTransactionSchema = z.object({
  amount,
  type,
  description: z.string().trim().max(280).optional(),
  // Accepts ISO date or date-time strings; invalid dates are rejected.
  date: z.coerce.date({ invalid_type_error: 'A valid ISO date is required' }),
  categoryId: z.string().uuid('categoryId must be a valid id').optional(),
});

// Partial update; categoryId may be set to null to "uncategorize".
export const updateTransactionSchema = z
  .object({
    amount,
    type,
    description: z.string().trim().max(280).nullable(),
    date: z.coerce.date(),
    categoryId: z.string().uuid().nullable(),
  })
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided',
  });

export const listTransactionsQuerySchema = z.object({
  type: type.optional(),
  categoryId: z.string().uuid().optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  page: z.coerce.number().int().min(1).default(1),
  // Cap pageSize so a client can't request an unbounded result set.
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  sort: z.enum(['asc', 'desc']).default('desc'),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type ListTransactionsQuery = z.infer<typeof listTransactionsQuerySchema>;
