import { prisma } from './prisma';
import {
  canDelete,
  canEdit,
  canShare,
  canView,
  type Access,
} from './permission-rules';

export { canDelete, canEdit, canShare, canView };
export type { Access };

export async function getAccess(userId: string, documentId: string): Promise<Access> {
  if (!userId || !documentId) {
    return null;
  }

  const document = await prisma.document.findUnique({
    where: { id: documentId },
    select: {
      ownerId: true,
      shares: {
        where: { userId },
        select: { role: true },
        take: 1,
      },
    },
  });

  if (!document) {
    return null;
  }

  if (document.ownerId === userId) {
    return 'OWNER';
  }

  const share = document.shares[0];
  if (!share) {
    return null;
  }

  return share.role;
}
