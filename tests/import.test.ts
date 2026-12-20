import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  docxToHtml,
  mdToHtml,
  titleFromFilename,
  txtToHtml,
  validateUpload,
} from '@/lib/import';

const MB = 1024 * 1024;

describe('validateUpload', () => {
  it.each(['a.txt', 'a.md', 'A.DOCX'])('accepts %s', (name) => {
    expect(validateUpload(name, 100).valid).toBe(true);
  });

  it('rejects unsupported extensions with the spec message and 400', () => {
    const result = validateUpload('photo.png', 100);
    expect(result).toMatchObject({
      valid: false,
      status: 400,
      error: 'Unsupported file type. Please upload .txt, .md or .docx.',
    });
  });

  it('rejects files with no extension', () => {
    expect(validateUpload('README', 10).valid).toBe(false);
  });

  it('rejects empty files', () => {
    const result = validateUpload('a.txt', 0);
    expect(result.valid).toBe(false);
    expect(result.error).toMatch(/empty/i);
  });

  it('accepts exactly 2 MB and rejects one byte more', () => {
    expect(validateUpload('a.txt', 2 * MB).valid).toBe(true);
    const over = validateUpload('a.txt', 2 * MB + 1);
    expect(over.valid).toBe(false);
    expect(over.error).toMatch(/2 MB/);
  });
});

describe('txtToHtml', () => {
  it('turns blank-line separated blocks into paragraphs and single newlines into <br>', () => {
    expect(txtToHtml('First line\nsecond line\n\nNext paragraph')).toBe(
      '<p>First line<br />second line</p><p>Next paragraph</p>'
    );
  });

  it('escapes HTML instead of interpreting it', () => {
    const out = txtToHtml('<script>alert(1)</script> & <b>bold</b>');
    expect(out).not.toContain('<script');
    expect(out).not.toContain('<b>');
    expect(out).toContain('&lt;script&gt;');
    expect(out).toContain('&amp;');
  });

  it('handles Windows line endings', () => {
    expect(txtToHtml('a\r\n\r\nb')).toBe('<p>a</p><p>b</p>');
  });

  it('returns an empty string for whitespace-only input', () => {
    expect(txtToHtml('  \n\n ')).toBe('');
  });
});

describe('mdToHtml', () => {
  it('converts headings and bullet lists', () => {
    const out = mdToHtml('# Title\n\n## Sub\n\n- one\n- two\n');
    expect(out).toContain('<h1>Title</h1>');
    expect(out).toContain('<h2>Sub</h2>');
    expect(out).toMatch(/<ul>\s*<li>one<\/li>\s*<li>two<\/li>\s*<\/ul>/);
  });

  it('converts emphasis', () => {
    expect(mdToHtml('**bold** and *italic*')).toBe('<p><strong>bold</strong> and <em>italic</em></p>\n');
  });

  it('sanitizes raw HTML embedded in markdown', () => {
    const out = mdToHtml('Hello\n\n<script>alert(1)</script>\n\n<img src=x onerror="alert(1)">');
    expect(out).not.toContain('<script');
    expect(out).not.toContain('onerror');
    expect(out).not.toContain('<img');
    expect(out).toContain('Hello');
  });

  it('drops disallowed constructs such as links and code blocks to plain text', () => {
    const out = mdToHtml('[x](javascript:alert(1))');
    expect(out).not.toContain('href');
    expect(out).not.toContain('javascript');
  });
});

describe('docxToHtml', () => {
  it('converts the sample .docx into sanitized HTML with real content', async () => {
    const buffer = readFileSync(path.resolve(__dirname, '../samples/sample.docx'));
    const html = await docxToHtml(buffer);
    expect(html.length).toBeGreaterThan(0);
    expect(html).toMatch(/<(p|h1|h2|ul)/);
    expect(html).not.toMatch(/<img|<script|style=/);
  });

  it('rejects a buffer that is not a valid .docx', async () => {
    await expect(docxToHtml(Buffer.from('this is not a zip file'))).rejects.toThrow();
  });
});

describe('titleFromFilename', () => {
  it('strips the extension', () => {
    expect(titleFromFilename('Meeting notes.md')).toBe('Meeting notes');
  });

  it('only removes the final extension', () => {
    expect(titleFromFilename('report.v2.docx')).toBe('report.v2');
  });

  it('trims whitespace and ignores any path', () => {
    expect(titleFromFilename('  C:\\docs\\ plan  .txt')).toBe('plan');
  });

  it('truncates to 120 characters', () => {
    expect(titleFromFilename(`${'a'.repeat(200)}.txt`)).toHaveLength(120);
  });

  it('falls back to "Imported document" when nothing is left', () => {
    expect(titleFromFilename('.txt')).toBe('.txt');
    expect(titleFromFilename('   .md')).toBe('Imported document');
    expect(titleFromFilename('')).toBe('Imported document');
  });
});
