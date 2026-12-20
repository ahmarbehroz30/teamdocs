import { describe, expect, it } from 'vitest';
import {
  MAX_CONTENT_LENGTH,
  MAX_TITLE_LENGTH,
  createShareSchema,
  updateDocumentSchema,
  updateShareSchema,
} from '@/lib/schemas';

describe('createShareSchema', () => {
  it('accepts a valid email and role, trimming and lowercasing the email', () => {
    const result = createShareSchema.safeParse({ email: '  Reviewer@Ajaia.Local ', role: 'VIEWER' });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data).toEqual({ email: 'reviewer@ajaia.local', role: 'VIEWER' });
    }
  });

  it('rejects a malformed email', () => {
    expect(createShareSchema.safeParse({ email: 'not-an-email', role: 'EDITOR' }).success).toBe(false);
  });

  it('rejects an unknown role, including OWNER', () => {
    expect(createShareSchema.safeParse({ email: 'a@b.co', role: 'ADMIN' }).success).toBe(false);
    expect(createShareSchema.safeParse({ email: 'a@b.co', role: 'OWNER' }).success).toBe(false);
  });
});

describe('updateShareSchema', () => {
  it('accepts EDITOR and VIEWER only', () => {
    expect(updateShareSchema.safeParse({ role: 'EDITOR' }).success).toBe(true);
    expect(updateShareSchema.safeParse({ role: 'OWNER' }).success).toBe(false);
  });
});

describe('updateDocumentSchema', () => {
  it('accepts a title-only and a content-only update', () => {
    expect(updateDocumentSchema.safeParse({ title: 'Plan' }).success).toBe(true);
    expect(updateDocumentSchema.safeParse({ content: '<p>Hi</p>' }).success).toBe(true);
  });

  it('rejects an empty or whitespace-only title', () => {
    expect(updateDocumentSchema.safeParse({ title: '' }).success).toBe(false);
    expect(updateDocumentSchema.safeParse({ title: '   ' }).success).toBe(false);
  });

  it('enforces the title length boundary', () => {
    expect(updateDocumentSchema.safeParse({ title: 'a'.repeat(MAX_TITLE_LENGTH) }).success).toBe(true);
    expect(updateDocumentSchema.safeParse({ title: 'a'.repeat(MAX_TITLE_LENGTH + 1) }).success).toBe(false);
  });

  it('enforces the content length boundary', () => {
    expect(updateDocumentSchema.safeParse({ content: 'a'.repeat(MAX_CONTENT_LENGTH) }).success).toBe(true);
    expect(updateDocumentSchema.safeParse({ content: 'a'.repeat(MAX_CONTENT_LENGTH + 1) }).success).toBe(false);
  });

  it('rejects an empty update', () => {
    expect(updateDocumentSchema.safeParse({}).success).toBe(false);
  });
});
