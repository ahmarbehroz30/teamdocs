import { prisma } from './prisma';
import { canShare, getAccess } from './permissions';
import { jsonError } from './http';
import type { Share } from './types';
import type { DocumentShare as ShareRow, User as UserRow } from '@prisma/client';

export type OwnerGuard = { ok: true } | { ok: false; response: ReturnType<typeof jsonError> };

/** Confirms the document exists and the user owns it. Single place for the share routes' access rule. */
export async function requireOwner(userId: string, documentId: string): Promise<OwnerGuard> {
  const exists = await prisma.document.findUnique({
    where: { id: documentId },
    select: { id: true },
  });
  if (!exists) {
    return { ok: false, response: jsonError('This document could not be found.', 404) };
  }

  const access = await getAccess(userId, documentId);
  if (!canShare(access)) {
    return {
      ok: false,
      response: jsonError('Only the document owner can manage sharing.', 403),
    };
  }
  return { ok: true };
}

type ShareWithUser = Pick<ShareRow, 'id' | 'documentId' | 'userId' | 'role' | 'createdAt'> & {
  user: Pick<UserRow, 'email' | 'name'>;
};

export function toShareDto(share: ShareWithUser): Share {
  return {
    id: share.id,
    documentId: share.documentId,
    userId: share.userId,
    email: share.user.email,
    name: share.user.name,
    role: share.role,
    createdAt: share.createdAt.toISOString(),
  };
}

export const SHARE_INCLUDE = {
  user: { select: { email: true, name: true } },
} as const;
