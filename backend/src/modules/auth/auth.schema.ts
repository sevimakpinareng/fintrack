import { z } from 'zod';

export const credentialsSchema = z.object({
  email: z.string().email('A valid email is required').toLowerCase().trim(),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128, 'Password is too long'),
});

export type Credentials = z.infer<typeof credentialsSchema>;
