import { beforeEach, describe, expect, it, vi } from 'vitest';

const findUnique = vi.fn();

vi.mock('@/lib/prisma', () => ({
  prisma: { document: { findUnique: (...args: unknown[]) => findUnique(...args) } },
}));

import { getAccess } from '@/lib/permissions';

describe('getAccess', () => {
  beforeEach(() => findUnique.mockReset());

  it('returns OWNER for the document owner', async () => {
    findUnique.mockResolvedValue({ ownerId: 'u1', shares: [] });
    expect(await getAccess('u1', 'd1')).toBe('OWNER');
  });

  it('returns EDITOR for a user with an EDITOR share', async () => {
    findUnique.mockResolvedValue({ ownerId: 'u1', shares: [{ role: 'EDITOR' }] });
    expect(await getAccess('u2', 'd1')).toBe('EDITOR');
  });

  it('returns VIEWER for a user with a VIEWER share', async () => {
    findUnique.mockResolvedValue({ ownerId: 'u1', shares: [{ role: 'VIEWER' }] });
    expect(await getAccess('u2', 'd1')).toBe('VIEWER');
  });

  it('returns null for an unrelated user', async () => {
    findUnique.mockResolvedValue({ ownerId: 'u1', shares: [] });
    expect(await getAccess('u3', 'd1')).toBeNull();
  });

  it('returns null when the document does not exist', async () => {
    findUnique.mockResolvedValue(null);
    expect(await getAccess('u1', 'missing')).toBeNull();
  });

  it('only asks the database for the requesting user\'s share', async () => {
    findUnique.mockResolvedValue({ ownerId: 'u1', shares: [] });
    await getAccess('u2', 'd1');
    expect(findUnique).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'd1' },
        select: expect.objectContaining({
          shares: expect.objectContaining({ where: { userId: 'u2' } }),
        }),
      })
    );
  });

  it('returns null without querying for empty ids', async () => {
    expect(await getAccess('', 'd1')).toBeNull();
    expect(findUnique).not.toHaveBeenCalled();
  });
});
