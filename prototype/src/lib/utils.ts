export const MAX_IMPORT_BYTES = 2 * 1024 * 1024; // 2 MB
export const SUPPORTED_IMPORT_EXTENSIONS = ['.txt', '.md', '.docx'] as const;
export const UNSUPPORTED_FILE_MESSAGE =
  "That file type isn't supported. Upload a .txt, .md or .docx file under 2 MB.";

const AVATAR_PALETTES: ReadonlyArray<{ bg: string; fg: string }> = [
  { bg: '#DDECEF', fg: '#0E555C' },
  { bg: '#E6E4F0', fg: '#433A6E' },
  { bg: '#E3ECE5', fg: '#2C5C40' },
  { bg: '#F2E7DC', fg: '#7A4E22' },
  { bg: '#E4E8EE', fg: '#324156' },
  { bg: '#EFE3E5', fg: '#72353E' },
];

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

export function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function plainTextToHtml(text: string): string {
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').trim();
  if (!normalized) return '<p></p>';

  const paragraphs = normalized.split(/\n{2,}/);
  return paragraphs
    .map((block) => {
      const lines = block.split('\n').map((line) => escapeHtml(line));
      return `<p>${lines.join('<br>')}</p>`;
    })
    .join('');
}

export function getFileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  if (dot < 0) return '';
  return fileName.slice(dot).toLowerCase();
}

export function stripFileExtension(fileName: string): string {
  const dot = fileName.lastIndexOf('.');
  const base = dot > 0 ? fileName.slice(0, dot) : fileName;
  const cleaned = base.replace(/[_-]+/g, ' ').replace(/\s+/g, ' ').trim();
  return cleaned || 'Imported document';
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
      status: 422,
    };
  }

  if (file.size > MAX_IMPORT_BYTES) {
    return {
      valid: false,
      error: 'That file is larger than 2 MB. Upload a smaller .txt, .md or .docx file.',
      status: 422,
    };
  }

  return {
    valid: true,
    extension: ext as (typeof SUPPORTED_IMPORT_EXTENSIONS)[number],
  };
}

/**
 * Strips dangerous tags and attributes from HTML produced by markdown/docx parsers.
 * Keeps formatting tags supported by TipTap StarterKit.
 */
export function sanitizeImportedHtml(rawHtml: string): string {
  const withoutDangerousBlocks = rawHtml
    .replace(/<(script|style|iframe|object|embed|noscript)[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<!--[\s\S]*?-->/g, '');

  const allowedTags = new Set([
    'p',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'ul',
    'ol',
    'li',
    'strong',
    'b',
    'em',
    'i',
    'u',
    's',
    'blockquote',
    'code',
    'pre',
    'br',
    'hr',
  ]);

  const sanitized = withoutDangerousBlocks.replace(
    /<\/?([a-zA-Z0-9]+)(?:\s[^>]*)?\/?>/g,
    (match, rawTag: string) => {
      const tag = rawTag.toLowerCase();
      if (!allowedTags.has(tag)) {
        return '';
      }
      const isClosing = match.startsWith('</');
      if (isClosing) {
        return `</${tag}>`;
      }
      if (tag === 'br' || tag === 'hr') {
        return `<${tag}>`;
      }
      return `<${tag}>`;
    }
  );

  const trimmed = sanitized.trim();
  return trimmed || '<p></p>';
}
