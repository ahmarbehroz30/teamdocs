import { prisma } from './prisma';
import { getAccess } from './permissions';
import { extractPreviewText } from './utils';
import type { DocDetail, DocumentListResult, Role } from './types';

export async function listDocumentsForUser(userId: string): Promise<DocumentListResult> {
  const [ownedRows, shareRows] = await Promise.all([
    prisma.document.findMany({
      where: { ownerId: userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        owner: {
          select: { id: true, name: true, email: true },
        },
        _count: {
          select: { shares: true },
        },
      },
    }),
    prisma.documentShare.findMany({
      where: {
        userId,
        document: {
          ownerId: { not: userId },
        },
      },
      orderBy: {
        document: {
          updatedAt: 'desc',
        },
      },
      include: {
        document: {
          include: {
            owner: {
              select: { id: true, name: true, email: true },
            },
            _count: {
              select: { shares: true },
            },
          },
        },
      },
    }),
  ]);

  return {
    owned: ownedRows.map((doc) => ({
      id: doc.id,
      title: doc.title,
      preview: extractPreviewText(doc.content),
      ownerId: doc.ownerId,
      owner: doc.owner,
      role: 'OWNER' as const,
      shareCount: doc._count.shares,
      updatedAt: doc.updatedAt.toISOString(),
      createdAt: doc.createdAt.toISOString(),
    })),
    shared: shareRows.map((share) => ({
      id: share.document.id,
      title: share.document.title,
      preview: extractPreviewText(share.document.content),
      ownerId: share.document.ownerId,
      owner: share.document.owner,
      role: share.role,
      shareCount: share.document._count.shares,
      updatedAt: share.document.updatedAt.toISOString(),
      createdAt: share.document.createdAt.toISOString(),
    })),
  };
}

export type DocumentLookupResult =
  | { status: 'not_found' }
  | { status: 'forbidden' }
  | { status: 'ok'; data: DocDetail };

export async function getDocumentForUser(
  userId: string,
  documentId: string
): Promise<DocumentLookupResult> {
  const doc = await prisma.document.findUnique({
    where: { id: documentId },
    include: {
      owner: {
        select: { id: true, name: true, email: true },
      },
      shares: {
        orderBy: { createdAt: 'asc' },
        include: {
          user: {
            select: { id: true, name: true, email: true },
          },
        },
      },
    },
  });

  if (!doc) {
    return { status: 'not_found' };
  }

  const access = await getAccess(userId, documentId);
  if (!access) {
    return { status: 'forbidden' };
  }

  return {
    status: 'ok',
    data: {
      doc: {
        id: doc.id,
        title: doc.title,
        content: doc.content,
        ownerId: doc.ownerId,
        createdAt: doc.createdAt.toISOString(),
        updatedAt: doc.updatedAt.toISOString(),
      },
      access: access as Role,
      owner: doc.owner,
      shares:
        access === 'OWNER'
          ? doc.shares.map((share) => ({
              id: share.id,
              documentId: share.documentId,
              userId: share.userId,
              email: share.user.email,
              name: share.user.name,
              role: share.role,
              createdAt: share.createdAt.toISOString(),
            }))
          : [],
    },
  };
}
