import mammoth from 'mammoth';
import { marked } from 'marked';
import { sanitizeDocumentHtml } from './sanitize';
import { MAX_TITLE_LENGTH } from './schemas';
import { validateImportFile, type FileValidationResult } from './utils';

export const IMPORT_TITLE_FALLBACK = 'Imported document';
export const CORRUPT_FILE_MESSAGE =
  "We couldn't read that file. It may be corrupt or not a valid document.";

/** Validates by extension and size only. Pure, so the route and tests share it. */
export function validateUpload(name: string, size: number): FileValidationResult {
  return validateImportFile({ name, size });
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function txtToHtml(text: string): string {
  const normalized = text.replace(/^﻿/, '').replace(/\r\n?/g, '\n').trim();
  if (!normalized) return '';

  return sanitizeDocumentHtml(
    normalized
      .split(/\n{2,}/)
      .map((block) => block.trim())
      .filter(Boolean)
      .map((block) => `<p>${escapeHtml(block).replace(/\n/g, '<br>')}</p>`)
      .join('')
  );
}

export function mdToHtml(markdown: string): string {
  const html = marked.parse(markdown.replace(/^﻿/, ''), { async: false });
  return sanitizeDocumentHtml(html);
}

export async function docxToHtml(buffer: Buffer): Promise<string> {
  const result = await mammoth.convertToHtml(
    { buffer },
    // Images are dropped: the converter never reads them and the sanitizer removes the empty <img>.
    { convertImage: mammoth.images.imgElement(async () => ({ src: '' })) }
  );
  return sanitizeDocumentHtml(result.value);
}

export function titleFromFilename(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop() ?? '';
  const dot = base.lastIndexOf('.');
  const withoutExt = dot > 0 ? base.slice(0, dot) : base;
  const title = withoutExt.replace(/\s+/g, ' ').trim().slice(0, MAX_TITLE_LENGTH).trim();
  return title || IMPORT_TITLE_FALLBACK;
}
