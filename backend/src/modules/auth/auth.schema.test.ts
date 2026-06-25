import { describe, expect, it } from 'vitest';
import { credentialsSchema } from './auth.schema.js';

describe('credentialsSchema', () => {
  it('accepts a valid email and password', () => {
    const result = credentialsSchema.parse({
      email: 'User@Example.com',
      password: 'supersecret',
    });
    // Email is normalised to lowercase and trimmed.
    expect(result.email).toBe('user@example.com');
    expect(result.password).toBe('supersecret');
  });

  it('rejects an invalid email', () => {
    const result = credentialsSchema.safeParse({ email: 'nope', password: 'supersecret' });
    expect(result.success).toBe(false);
  });

  it('rejects a password shorter than 8 characters', () => {
    const result = credentialsSchema.safeParse({ email: 'a@b.com', password: 'short' });
    expect(result.success).toBe(false);
  });
});
