import { z } from 'zod';

// Decimal(12,2) ceiling, same as transaction amounts.
const MAX_AMOUNT = 9_999_999_999.99;

// "YYYY-MM" with a valid month (01-12). Used to validate the :month path param.
export const monthParamSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'month must be in YYYY-MM format');

export const upsertBudgetSchema = z.object({
  monthlyLimit: z
    .number({ invalid_type_error: 'monthlyLimit must be a number' })
    .positive('monthlyLimit must be greater than zero')
    .max(MAX_AMOUNT, 'monthlyLimit is too large'),
});

export type UpsertBudgetInput = z.infer<typeof upsertBudgetSchema>;
