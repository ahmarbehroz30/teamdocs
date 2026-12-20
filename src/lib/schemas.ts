import { z } from 'zod';

export const MAX_TITLE_LENGTH = 120;
export const MAX_CONTENT_LENGTH = 1_000_000;

export const shareRoleSchema = z.enum(['VIEWER', 'EDITOR']);

export const createDocumentSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Title must be at least 1 character.')
    .max(MAX_TITLE_LENGTH, `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`)
    .optional(),
  content: z
    .string()
    .max(MAX_CONTENT_LENGTH, `Content must be ${MAX_CONTENT_LENGTH} characters or fewer.`)
    .optional(),
});

export const updateDocumentSchema = z
  .object({
    title: z
      .string()
      .trim()
      .min(1, 'Title must be at least 1 character.')
      .max(MAX_TITLE_LENGTH, `Title must be ${MAX_TITLE_LENGTH} characters or fewer.`)
      .optional(),
    content: z
      .string()
      .max(MAX_CONTENT_LENGTH, `Content must be ${MAX_CONTENT_LENGTH} characters or fewer.`)
      .optional(),
  })
  .refine((data) => data.title !== undefined || data.content !== undefined, {
    message: 'Provide a title or content to update.',
  });

export const createShareSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  role: shareRoleSchema,
});

export const updateShareSchema = z.object({
  role: shareRoleSchema,
});

export const loginSchema = z.object({
  userId: z.string().trim().min(1, 'Select a user account.'),
});
