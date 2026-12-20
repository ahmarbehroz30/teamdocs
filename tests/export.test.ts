import { describe, expect, it } from 'vitest';
import { exportFileName, htmlToMarkdown } from '@/lib/export';

describe('htmlToMarkdown', () => {
  it('converts headings', () => {
    const md = htmlToMarkdown('<h1>Title</h1><h2>Sub</h2><p>Body</p>');
    expect(md).toContain('# Title');
    expect(md).toContain('## Sub');
    expect(md).toContain('Body');
  });

  it('converts bold and italic', () => {
    const md = htmlToMarkdown('<p><strong>bold</strong> and <em>italic</em></p>');
    expect(md).toBe('**bold** and *italic*\n');
  });

  it('converts bullet and numbered lists', () => {
    const md = htmlToMarkdown('<ul><li>a</li><li>b</li></ul><ol><li>one</li><li>two</li></ol>');
    expect(md).toMatch(/-\s+a\n-\s+b/);
    expect(md).toMatch(/1\.\s+one\n2\.\s+two/);
  });

  it('keeps underline as inline html', () => {
    expect(htmlToMarkdown('<p><u>under</u></p>')).toBe('<u>under</u>\n');
  });

  it('returns a single newline for an empty document', () => {
    expect(htmlToMarkdown('')).toBe('\n');
  });
});

import { countWords } from '@/lib/utils';

describe('countWords', () => {
  it('counts words and ignores extra whitespace', () => {
    expect(countWords('  one  two\nthree ')).toBe(3);
    expect(countWords('')).toBe(0);
  });
});

describe('exportFileName', () => {
  it('strips characters that are unsafe in file names', () => {
    expect(exportFileName('Q3: plan/draft?')).toBe('Q3 plandraft');
  });
  it('falls back when nothing is left', () => {
    expect(exportFileName('///')).toBe('Untitled document');
  });
});
