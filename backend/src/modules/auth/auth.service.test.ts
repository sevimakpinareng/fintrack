import bcrypt from 'bcryptjs';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { HttpError } from '../../lib/errors.js';

// Mock the Prisma client so the service can be tested without a database.
const mockPrisma = {
  user: {
    findUnique: vi.fn(),
    create: vi.fn(),
  },
};
vi.mock('../../lib/prisma.js', () => ({ prisma: mockPrisma }));

// Imported after the mock is registered.
const { register, login } = await import('./auth.service.js');

beforeEach(() => {
  vi.clearAllMocks();
});

describe('auth.service register', () => {
  it('creates a user and returns a token, never exposing the hash', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);
    mockPrisma.user.create.mockResolvedValue({
      id: 'u1',
      email: 'a@b.com',
      passwordHash: 'hashed',
      createdAt: new Date(),
    });

    const result = await register({ email: 'a@b.com', password: 'supersecret' });

    expect(result.token).toBeTypeOf('string');
    expect(result.user.email).toBe('a@b.com');
    expect(result.user).not.toHaveProperty('passwordHash');
  });

  it('rejects a duplicate email with 409', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 'u1', email: 'a@b.com' });

    await expect(register({ email: 'a@b.com', password: 'supersecret' })).rejects.toMatchObject({
      constructor: HttpError,
      statusCode: 409,
    });
  });
});

describe('auth.service login', () => {
  it('rejects a wrong password with 401', async () => {
    const passwordHash = await bcrypt.hash('correct-password', 10);
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'a@b.com',
      passwordHash,
      createdAt: new Date(),
    });

    await expect(login({ email: 'a@b.com', password: 'wrong-password' })).rejects.toMatchObject({
      statusCode: 401,
    });
  });

  it('returns a token on correct credentials', async () => {
    const passwordHash = await bcrypt.hash('correct-password', 10);
    mockPrisma.user.findUnique.mockResolvedValue({
      id: 'u1',
      email: 'a@b.com',
      passwordHash,
      createdAt: new Date(),
    });

    const result = await login({ email: 'a@b.com', password: 'correct-password' });
    expect(result.token).toBeTypeOf('string');
    expect(result.user.id).toBe('u1');
  });
});
