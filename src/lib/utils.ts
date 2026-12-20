export const MAX_IMPORT_BYTES = 2 * 1024 * 1024; // 2 MB
export const SUPPORTED_IMPORT_EXTENSIONS = ['.txt', '.md', '.docx'] as const;
export const UNSUPPORTED_FILE_MESSAGE = 'Unsupported file type. Please upload .txt, .md or .docx.';
export const DEFAULT_DOCUMENT_TITLE = 'Untitled document';
export const MAX_TITLE_LENGTH = 120;

const AVATAR_PALETTES: ReadonlyArray<{ bg: string; fg: string }> = [
  { bg: '#DDECEF', fg: '#0E555C' },
  { bg: '#E6E4F0', fg: '#433A6E' },
  { bg: '#E3ECE5', fg: '#2C5C40' },
  { bg: '#F2E7DC', fg: '#7A4E22' },
  { bg: '#E4E8EE', fg: '#324156' },
  { bg: '#EFE3E5', fg: '#72353E' },
];

export function normalizeTitle(rawTitle: string): string {
  const cleaned = rawTitle.replace(/\s+/g, ' ').trim();
  if (!cleaned) return DEFAULT_DOCUMENT_TITLE;
  return cleaned.slice(0, MAX_TITLE_LENGTH);
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export function getAvatarPalette(userId: string): { bg: string; fg: string } {
  let hash = 0;
  for (let i = 0; i < userId.length; i += 1) {
    hash = (hash * 31 + userId.charCodeAt(i)) >>> 0;
  }
  return AVATAR_PALETTES[hash % AVATAR_PALETTES.length];
}

export function formatRelativeTime(isoString: string, nowMs: number = Date.now()): string {
  const timestamp = Date.parse(isoString);
  if (Number.isNaN(timestamp)) return 'Just now';

  const diffSeconds = Math.max(0, Math.floor((nowMs - timestamp) / 1000));
  if (diffSeconds < 45) return 'Just now';

  const diffMinutes = Math.floor(diffSeconds / 60);
  if (diffMinutes < 60) {
    return diffMinutes === 1 ? '1 min ago' : `${diffMinutes} min ago`;
  }

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) {
    return diffHours === 1 ? '1 hr ago' : `${diffHours} hr ago`;
  }

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays === 1) return 'Yesterday';
  if (diffDays < 7) return `${diffDays} days ago`;

  const date = new Date(timestamp);
  const currentYear = new Date(nowMs).getFullYear();
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    ...(date.getFullYear() !== currentYear ? { year: 'numeric' } : {}),
  });
}

export function extractPreviewText(html: string, maxLength: number = 120): string {
  const plain = html
    .replace(/<\/h[1-6]>/gi, ' — ')
    .replace(/<\/(p|li|div|blockquote|tr)>/gi, ' ')
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .replace(/\s*—\s*$/g, '')
    .replace(/(—\s*){2,}/g, '— ')
    .trim();

  if (!plain) return 'Empty document';
  if (plain.length <= maxLength) return plain;
  return `${plain.slice(0, maxLength - 1).trimEnd()}…`;
}

export function getFileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  if (dot < 0) return '';
  return fileName.slice(dot).toLowerCase();
}

export interface FileValidationResult {
  valid: boolean;
  extension?: (typeof SUPPORTED_IMPORT_EXTENSIONS)[number];
  error?: string;
  status?: number;
}

export function validateImportFile(file: { name: string; size: number }): FileValidationResult {
  const ext = getFileExtension(file.name);
  const isSupported = (SUPPORTED_IMPORT_EXTENSIONS as readonly string[]).includes(ext);

  if (!isSupported) {
    return {
      valid: false,
      error: UNSUPPORTED_FILE_MESSAGE,
      status: 400,
    };
  }

  if (file.size === 0) {
    return {
      valid: false,
      error: 'That file is empty. Upload a file with some content.',
      status: 400,
    };
  }

  if (file.size > MAX_IMPORT_BYTES) {
    return {
      valid: false,
      error: 'That file is larger than 2 MB. Upload a smaller .txt, .md or .docx file.',
      status: 400,
    };
  }

  return {
    valid: true,
    extension: ext as (typeof SUPPORTED_IMPORT_EXTENSIONS)[number],
  };
}

export function countWords(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split(/\s+/).length : 0;
}
