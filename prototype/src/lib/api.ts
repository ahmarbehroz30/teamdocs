import { marked } from 'marked';
import mammoth from 'mammoth';
import {
  ApiError,
  type Doc,
  type DocDetail,
  type DocSummary,
  type DocumentListResult,
  type Role,
  type Share,
  type ShareRole,
  type User,
} from './types';
import {
  extractPreviewText,
  plainTextToHtml,
  sanitizeImportedHtml,
  stripFileExtension,
  validateImportFile,
} from './utils';

interface ShareRecord {
  id: string;
  docId: string;
  userId: string;
  role: ShareRole;
  createdAt: string;
}

interface MockStore {
  users: User[];
  docs: Doc[];
  shares: ShareRecord[];
  nextDocSeq: number;
  nextShareSeq: number;
}

const SEED_USERS: User[] = [
  { id: 'u_ahmar', name: 'Ahmar', email: 'ahmar@ajaia.local' },
  { id: 'u_reviewer', name: 'Reviewer', email: 'reviewer@ajaia.local' },
  { id: 'u_teammate', name: 'Teammate', email: 'teammate@ajaia.local' },
];

function createSeedStore(): MockStore {
  const now = Date.now();
  const minutesAgo = (min: number) => new Date(now - min * 60_000).toISOString();
  const hoursAgo = (hr: number) => new Date(now - hr * 3_600_000).toISOString();

  return {
    users: SEED_USERS.map((user) => ({ ...user })),
    docs: [
      {
        id: 'doc_product_brief',
        title: 'Q1 product roadmap brief',
        content: [
          '<h1>Overview</h1>',
          '<p>This brief aligns engineering, design, and operations around the three milestones we plan to ship before the end of the quarter. Keep feedback focused on scope trade-offs and customer impact.</p>',
          '<h2>Priorities for this cycle</h2>',
          '<ul>',
          '<li><p>Improve document opening speed and tighten autosave recovery on slow networks.</p></li>',
          '<li><p>Introduce view-only and edit-level sharing controls with clear inline warnings.</p></li>',
          '<li><p>Support importing existing drafts from Markdown, plain text, and Word files.</p></li>',
          '</ul>',
          '<p>Please leave inline notes in this draft ahead of Thursday’s review meeting so we can lock the final engineering schedule.</p>',
        ].join(''),
        ownerId: 'u_ahmar',
        createdAt: hoursAgo(26),
        updatedAt: minutesAgo(18),
      },
      {
        id: 'doc_release_notes',
        title: 'Editorial style guidelines',
        content: [
          '<h1>Writing for clarity</h1>',
          '<p>Every note, policy, and customer update should read like a calm conversation with a thoughtful colleague. Short sentences and plain verbs beat formal jargon every time.</p>',
          '<ul>',
          '<li><p>Lead with the conclusion before adding supporting background.</p></li>',
          '<li><p>Use sentence case for headings, labels, and button text.</p></li>',
          '<li><p>Replace vague placeholders with concrete examples and real dates.</p></li>',
          '</ul>',
        ].join(''),
        ownerId: 'u_ahmar',
        createdAt: hoursAgo(72),
        updatedAt: hoursAgo(5),
      },
    ],
    shares: [
      {
        id: 'sh_1',
        docId: 'doc_product_brief',
        userId: 'u_reviewer',
        role: 'editor',
        createdAt: hoursAgo(6),
      },
    ],
    nextDocSeq: 1,
    nextShareSeq: 2,
  };
}

let store: MockStore = createSeedStore();
let delayScale = 1;

/** Used by unit tests to restore deterministic seed state and skip artificial latency. */
export function resetMockStore(options?: { delayScale?: number }): void {
  store = createSeedStore();
  if (typeof options?.delayScale === 'number') {
    delayScale = options.delayScale;
  }
}

function wait(): Promise<void> {
  if (delayScale <= 0) return Promise.resolve();
  const ms = Math.round((150 + Math.random() * 150) * delayScale);
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

function requireUser(userId: string | null | undefined): User {
  if (!userId) {
    throw new ApiError('Please sign in to continue.', 401);
  }
  const user = store.users.find((u) => u.id === userId);
  if (!user) {
    throw new ApiError('Your account could not be found.', 401);
  }
  return user;
}

function findUserById(userId: string): User {
  const user = store.users.find((u) => u.id === userId);
  if (!user) {
    return { id: userId, name: 'Unknown user', email: 'unknown@ajaia.local' };
  }
  return { ...user };
}

function findDocOrThrow(docId: string): Doc {
  const doc = store.docs.find((d) => d.id === docId);
  if (!doc) {
    throw new ApiError('This document could not be found.', 404);
  }
  return doc;
}

function getRoleForUser(userId: string, doc: Doc): Role | null {
  if (doc.ownerId === userId) return 'owner';
  const share = store.shares.find((s) => s.docId === doc.id && s.userId === userId);
  return share ? share.role : null;
}

function buildShareDTO(record: ShareRecord): Share {
  const user = findUserById(record.userId);
  return {
    id: record.id,
    docId: record.docId,
    userId: record.userId,
    email: user.email,
    name: user.name,
    role: record.role,
    createdAt: record.createdAt,
  };
}

function buildDocSummary(doc: Doc, role: Role): DocSummary {
  const shareCount = store.shares.filter((s) => s.docId === doc.id).length;
  return {
    id: doc.id,
    title: doc.title,
    preview: extractPreviewText(doc.content),
    ownerId: doc.ownerId,
    owner: findUserById(doc.ownerId),
    role,
    shareCount,
    updatedAt: doc.updatedAt,
    createdAt: doc.createdAt,
  };
}

export async function listUsers(): Promise<User[]> {
  await wait();
  return store.users.map((user) => ({ ...user }));
}

export async function getCurrentUser(userId: string): Promise<User> {
  await wait();
  return { ...requireUser(userId) };
}

export async function listDocuments(userId: string): Promise<DocumentListResult> {
  await wait();
  const user = requireUser(userId);

  const owned = store.docs
    .filter((doc) => doc.ownerId === user.id)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
    .map((doc) => buildDocSummary(doc, 'owner'));

  const shared = store.shares
    .filter((share) => share.userId === user.id)
    .map((share) => {
      const doc = store.docs.find((d) => d.id === share.docId);
      if (!doc || doc.ownerId === user.id) return null;
      return buildDocSummary(doc, share.role);
    })
    .filter((item): item is DocSummary => item !== null)
    .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt));

  return { owned, shared };
}

export async function getDocument(userId: string, id: string): Promise<DocDetail> {
  await wait();
  const user = requireUser(userId);
  const doc = findDocOrThrow(id);
  const role = getRoleForUser(user.id, doc);

  if (!role) {
    throw new ApiError(
      "You don't have access to this document. Ask the owner to share it with you.",
      403
    );
  }

  const shares = store.shares
    .filter((s) => s.docId === doc.id)
    .map((s) => buildShareDTO(s))
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));

  return {
    doc: { ...doc },
    role,
    owner: findUserById(doc.ownerId),
    shares,
  };
}

export async function createDocument(
  userId: string,
  initial?: { title?: string; content?: string }
): Promise<Doc> {
  await wait();
  const user = requireUser(userId);
  const now = new Date().toISOString();
  const id = `doc_${Date.now().toString(36)}_${store.nextDocSeq++}`;

  const doc: Doc = {
    id,
    title: initial?.title?.trim() || 'Untitled document',
    content: initial?.content ?? '<p></p>',
    ownerId: user.id,
    createdAt: now,
    updatedAt: now,
  };

  store.docs.push(doc);
  return { ...doc };
}

export async function updateDocument(
  userId: string,
  id: string,
  patch: Partial<Pick<Doc, 'title' | 'content'>>
): Promise<Doc> {
  await wait();
  const user = requireUser(userId);
  const doc = findDocOrThrow(id);
  const role = getRoleForUser(user.id, doc);

  if (!role || role === 'viewer') {
    throw new ApiError("You don't have permission to edit this document.", 403);
  }

  if (patch.title !== undefined) {
    if (typeof patch.title !== 'string') {
      throw new ApiError('Document title must be text.', 400);
    }
    doc.title = patch.title;
  }

  if (patch.content !== undefined) {
    if (typeof patch.content !== 'string') {
      throw new ApiError('Document content must be HTML text.', 400);
    }
    doc.content = patch.content;
  }

  doc.updatedAt = new Date().toISOString();
  return { ...doc };
}

export async function deleteDocument(userId: string, id: string): Promise<void> {
  await wait();
  const user = requireUser(userId);
  const doc = findDocOrThrow(id);

  if (doc.ownerId !== user.id) {
    throw new ApiError('Only the document owner can delete this document.', 403);
  }

  store.docs = store.docs.filter((d) => d.id !== id);
  store.shares = store.shares.filter((s) => s.docId !== id);
}

export async function listShares(id: string): Promise<Share[]> {
  await wait();
  findDocOrThrow(id);
  return store.shares
    .filter((s) => s.docId === id)
    .map((s) => buildShareDTO(s))
    .sort((a, b) => Date.parse(a.createdAt) - Date.parse(b.createdAt));
}

export async function addShare(
  userId: string,
  id: string,
  email: string,
  role: ShareRole
): Promise<Share> {
  await wait();
  const actor = requireUser(userId);
  const doc = findDocOrThrow(id);

  if (doc.ownerId !== actor.id) {
    throw new ApiError('Only the document owner can manage sharing.', 403);
  }

  if (role !== 'editor' && role !== 'viewer') {
    throw new ApiError('Please choose either "Can edit" or "View only".', 400);
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail) {
    throw new ApiError('Enter an email address to share this document.', 400);
  }

  if (normalizedEmail === actor.email.toLowerCase()) {
    throw new ApiError("You can't share a document with yourself.", 422);
  }

  const target = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);
  if (!target) {
    throw new ApiError(`No account found for ${email.trim()}.`, 404);
  }

  const existing = store.shares.find((s) => s.docId === doc.id && s.userId === target.id);
  if (existing) {
    existing.role = role;
    return buildShareDTO(existing);
  }

  const record: ShareRecord = {
    id: `sh_${store.nextShareSeq++}`,
    docId: doc.id,
    userId: target.id,
    role,
    createdAt: new Date().toISOString(),
  };
  store.shares.push(record);
  return buildShareDTO(record);
}

export async function updateShare(
  userId: string,
  id: string,
  shareId: string,
  role: ShareRole
): Promise<Share> {
  await wait();
  const actor = requireUser(userId);
  const doc = findDocOrThrow(id);

  if (doc.ownerId !== actor.id) {
    throw new ApiError('Only the document owner can manage sharing.', 403);
  }

  if (role !== 'editor' && role !== 'viewer') {
    throw new ApiError('Please choose either "Can edit" or "View only".', 400);
  }

  const record = store.shares.find((s) => s.docId === doc.id && (s.id === shareId || s.userId === shareId));
  if (!record) {
    throw new ApiError('That collaborator is no longer on this document.', 404);
  }

  record.role = role;
  return buildShareDTO(record);
}

export async function removeShare(userId: string, id: string, shareId: string): Promise<void> {
  await wait();
  const actor = requireUser(userId);
  const doc = findDocOrThrow(id);

  if (doc.ownerId !== actor.id) {
    throw new ApiError('Only the document owner can manage sharing.', 403);
  }

  const index = store.shares.findIndex(
    (s) => s.docId === doc.id && (s.id === shareId || s.userId === shareId)
  );
  if (index === -1) {
    throw new ApiError('That collaborator is no longer on this document.', 404);
  }

  store.shares.splice(index, 1);
}

export async function importFile(userId: string, file: File): Promise<Doc> {
  await wait();
  const user = requireUser(userId);

  if (!file) {
    throw new ApiError('Please select a file to import.', 400);
  }

  const validation = validateImportFile(file);
  if (!validation.valid || !validation.extension) {
    throw new ApiError(
      validation.error || "That file type isn't supported. Upload a .txt, .md or .docx file under 2 MB.",
      validation.status || 422
    );
  }

  let htmlContent = '<p></p>';
  let title = stripFileExtension(file.name);

  try {
    if (validation.extension === '.txt') {
      const text = await file.text();
      htmlContent = plainTextToHtml(text);
    } else if (validation.extension === '.md') {
      const markdown = await file.text();
      const parsed = await marked.parse(markdown, { async: true });
      htmlContent = sanitizeImportedHtml(parsed);

      const h1Match = markdown.match(/^\s*#\s+(.+?)\s*$/m);
      if (h1Match && h1Match[1]) {
        title = h1Match[1].trim();
      }
    } else if (validation.extension === '.docx') {
      const arrayBuffer = await file.arrayBuffer();
      const result = await mammoth.convertToHtml({ arrayBuffer });
      htmlContent = sanitizeImportedHtml(result.value);
    }
  } catch {
    throw new ApiError(
      'We could not read that file. Make sure it is a valid .txt, .md or .docx document.',
      422
    );
  }

  const now = new Date().toISOString();
  const id = `doc_${Date.now().toString(36)}_${store.nextDocSeq++}`;
  const doc: Doc = {
    id,
    title,
    content: htmlContent,
    ownerId: user.id,
    createdAt: now,
    updatedAt: now,
  };

  store.docs.push(doc);
  return { ...doc };
}
