import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addShare,
  createDocument,
  deleteDocument,
  getDocument,
  importFile,
  listDocuments,
  listShares,
  removeShare,
  resetMockStore,
  updateDocument,
  updateShare,
} from './api';
import { ApiError } from './types';
import {
  extractPreviewText,
  sanitizeImportedHtml,
  UNSUPPORTED_FILE_MESSAGE,
  validateImportFile,
} from './utils';

test('seed data separates owned and shared documents per user', async () => {
  resetMockStore({ delayScale: 0 });

  const ahmarDocs = await listDocuments('u_ahmar');
  assert.equal(ahmarDocs.owned.length, 2);
  assert.equal(ahmarDocs.shared.length, 0);

  const sharedBrief = ahmarDocs.owned.find((d) => d.id === 'doc_product_brief');
  assert.ok(sharedBrief);
  assert.equal(sharedBrief.shareCount, 1);

  const reviewerDocs = await listDocuments('u_reviewer');
  assert.equal(reviewerDocs.owned.length, 0);
  assert.equal(reviewerDocs.shared.length, 1);
  assert.equal(reviewerDocs.shared[0].role, 'editor');

  const teammateDocs = await listDocuments('u_teammate');
  assert.equal(teammateDocs.owned.length, 0);
  assert.equal(teammateDocs.shared.length, 0);
});

test('permissions enforce 401, 403, and 404 accurately', async () => {
  resetMockStore({ delayScale: 0 });

  await assert.rejects(
    () => listDocuments(''),
    (err: unknown) => err instanceof ApiError && err.status === 401
  );

  await assert.rejects(
    () => getDocument('u_teammate', 'doc_product_brief'),
    (err: unknown) => err instanceof ApiError && err.status === 403
  );

  await assert.rejects(
    () => getDocument('u_ahmar', 'doc_does_not_exist'),
    (err: unknown) => err instanceof ApiError && err.status === 404
  );

  // Editor can update content
  const updated = await updateDocument('u_reviewer', 'doc_product_brief', {
    title: 'Updated brief',
  });
  assert.equal(updated.title, 'Updated brief');

  // Editor cannot delete or manage sharing
  await assert.rejects(
    () => deleteDocument('u_reviewer', 'doc_product_brief'),
    (err: unknown) => err instanceof ApiError && err.status === 403
  );

  await assert.rejects(
    () => addShare('u_reviewer', 'doc_product_brief', 'teammate@ajaia.local', 'viewer'),
    (err: unknown) => err instanceof ApiError && err.status === 403
  );
});

test('sharing supports add, self/unknown validation, role updates, viewer read-only, and remove', async () => {
  resetMockStore({ delayScale: 0 });

  // Self-share rejected with 422
  await assert.rejects(
    () => addShare('u_ahmar', 'doc_release_notes', 'ahmar@ajaia.local', 'editor'),
    (err: unknown) => err instanceof ApiError && err.status === 422
  );

  // Unknown email rejected with 404
  await assert.rejects(
    () => addShare('u_ahmar', 'doc_release_notes', 'nobody@ajaia.local', 'viewer'),
    (err: unknown) => err instanceof ApiError && err.status === 404
  );

  // Share with teammate as view only
  const added = await addShare('u_ahmar', 'doc_release_notes', 'teammate@ajaia.local', 'viewer');
  assert.equal(added.role, 'viewer');

  const detail = await getDocument('u_teammate', 'doc_release_notes');
  assert.equal(detail.role, 'viewer');

  // Viewer cannot edit
  await assert.rejects(
    () => updateDocument('u_teammate', 'doc_release_notes', { content: '<p>Hack</p>' }),
    (err: unknown) => err instanceof ApiError && err.status === 403
  );

  // Upgrade to editor -> now editing works
  const promoted = await updateShare('u_ahmar', 'doc_release_notes', added.id, 'editor');
  assert.equal(promoted.role, 'editor');

  const afterEdit = await updateDocument('u_teammate', 'doc_release_notes', {
    title: 'Editorial guide v2',
  });
  assert.equal(afterEdit.title, 'Editorial guide v2');

  // Remove share revokes access
  await removeShare('u_ahmar', 'doc_release_notes', added.id);
  const shares = await listShares('doc_release_notes');
  assert.equal(shares.length, 0);

  await assert.rejects(
    () => getDocument('u_teammate', 'doc_release_notes'),
    (err: unknown) => err instanceof ApiError && err.status === 403
  );
});

test('create and delete lifecycle works cleanly', async () => {
  resetMockStore({ delayScale: 0 });

  const created = await createDocument('u_teammate', { title: 'My draft' });
  assert.equal(created.title, 'My draft');
  assert.equal(created.ownerId, 'u_teammate');

  const before = await listDocuments('u_teammate');
  assert.equal(before.owned.length, 1);

  await deleteDocument('u_teammate', created.id);
  const after = await listDocuments('u_teammate');
  assert.equal(after.owned.length, 0);
});

test('import validates extension and size and parses .txt and .md safely', async () => {
  resetMockStore({ delayScale: 0 });

  const badExt = validateImportFile({ name: 'report.pdf', size: 1200 });
  assert.equal(badExt.valid, false);
  assert.equal(badExt.error, UNSUPPORTED_FILE_MESSAGE);

  const tooBig = validateImportFile({ name: 'notes.md', size: 2 * 1024 * 1024 + 1 });
  assert.equal(tooBig.valid, false);
  assert.equal(tooBig.status, 422);

  const mdFile = new File(
    ['# Launch plan\n\nSummary line.\n\n- Item one\n- Item two\n\n<script>alert(1)</script>'],
    'launch-plan.md',
    { type: 'text/markdown' }
  );
  const importedMd = await importFile('u_teammate', mdFile);
  assert.equal(importedMd.title, 'Launch plan');
  assert.ok(importedMd.content.includes('<h1>Launch plan</h1>'));
  assert.ok(importedMd.content.includes('<ul>'));
  assert.ok(!importedMd.content.includes('<script'));

  const txtFile = new File(['First line\nSecond line\n\nSecond paragraph'], 'meeting_notes.txt', {
    type: 'text/plain',
  });
  const importedTxt = await importFile('u_teammate', txtFile);
  assert.equal(importedTxt.title, 'meeting notes');
  assert.ok(importedTxt.content.includes('First line<br>Second line'));
  assert.ok(importedTxt.content.includes('<p>Second paragraph</p>'));
});

test('utility helpers sanitize HTML and extract clean previews', () => {
  const dirty = '<p onclick="evil()">Hello <strong>world</strong></p><script>bad()</script>';
  assert.equal(sanitizeImportedHtml(dirty), '<p>Hello <strong>world</strong></p>');
  assert.equal(extractPreviewText('<h1>Title</h1><p>Body text here</p>'), 'Title — Body text here');
});
