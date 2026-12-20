import TurndownService from 'turndown';
import { DEFAULT_DOCUMENT_TITLE } from './utils';

function createConverter(): TurndownService {
  return new TurndownService({
    headingStyle: 'atx',
    bulletListMarker: '-',
    emDelimiter: '*',
    strongDelimiter: '**',
    codeBlockStyle: 'fenced',
  });
}

// Turndown has no underline rule; keep it as inline HTML so the info survives.
function addUnderlineRule(service: TurndownService): void {
  service.addRule('underline', {
    filter: 'u',
    replacement: (content) => `<u>${content}</u>`,
  });
}

/** Converts already-sanitized document HTML to Markdown. */
export function htmlToMarkdown(html: string): string {
  const service = createConverter();
  addUnderlineRule(service);
  return service.turndown(html).trim() + '\n';
}

/** Turns a document title into a safe download file name (without extension). */
export function exportFileName(title: string): string {
  const cleaned = title
    .replace(/[\\/:*?"<>|\u0000-\u001f]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 80);
  return cleaned || DEFAULT_DOCUMENT_TITLE;
}
