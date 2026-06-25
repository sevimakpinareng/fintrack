import { describe, expect, it } from 'vitest';
import { signToken, verifyToken } from './jwt.js';

describe('jwt helpers', () => {
  it('signs and verifies a token round-trip', () => {
    const token = signToken({ userId: 'user-123' });
    expect(typeof token).toBe('string');
    expect(verifyToken(token).userId).toBe('user-123');
  });

  it('rejects a tampered token', () => {
    const token = signToken({ userId: 'user-123' });
    expect(() => verifyToken(token + 'tampered')).toThrow();
  });
});
