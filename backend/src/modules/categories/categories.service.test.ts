import { beforeEach, describe, expect, it, vi } from 'vitest';

const mockPrisma = {
  category: {
    findFirst: vi.fn(),
    findMany: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
};
vi.mock('../../lib/prisma.js', () => ({ prisma: mockPrisma }));

const { create, rename, remove } = await import('./categories.service.js');

beforeEach(() => vi.clearAllMocks());

describe('categories.service create', () => {
  it('rejects a case-insensitive duplicate name with 409', async () => {
    mockPrisma.category.findFirst.mockResolvedValue({ id: 'c1', name: 'Food' });
    await expect(create('u', { name: 'food' })).rejects.toMatchObject({ statusCode: 409 });
    expect(mockPrisma.category.create).not.toHaveBeenCalled();
  });

  it('creates when no duplicate exists', async () => {
    mockPrisma.category.findFirst.mockResolvedValue(null);
    mockPrisma.category.create.mockResolvedValue({ id: 'c1', name: 'Food', userId: 'u' });
    await expect(create('u', { name: 'Food' })).resolves.toMatchObject({ id: 'c1' });
  });
});

describe('categories.service ownership', () => {
  it("returns 404 when renaming a category the user doesn't own", async () => {
    mockPrisma.category.findFirst.mockResolvedValue(null); // not found for this user
    await expect(rename('u', 'someone-elses-id', { name: 'X' })).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  it("returns 404 when deleting a category the user doesn't own", async () => {
    mockPrisma.category.findFirst.mockResolvedValue(null);
    await expect(remove('u', 'someone-elses-id')).rejects.toMatchObject({ statusCode: 404 });
    expect(mockPrisma.category.delete).not.toHaveBeenCalled();
  });
});
