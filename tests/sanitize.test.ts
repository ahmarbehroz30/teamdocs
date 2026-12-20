import { describe, expect, it } from 'vitest';
import { sanitizeDocumentHtml } from '@/lib/sanitize';

describe('sanitizeDocumentHtml', () => {
  it('removes script tags and their contents', () => {
    const out = sanitizeDocumentHtml('<p>Hello</p><script>alert(1)</script>');
    expect(out).toBe('<p>Hello</p>');
  });

  it('strips event-handler attributes such as onerror', () => {
    const out = sanitizeDocumentHtml('<p onclick="x()">Hi</p><img src="x" onerror="alert(1)">');
    expect(out).toBe('<p>Hi</p>');
  });

  it('strips javascript: links by dropping the anchor tag', () => {
    const out = sanitizeDocumentHtml('<a href="javascript:alert(1)">click</a>');
    expect(out).toBe('click');
  });

  it('keeps every allowed tag', () => {
    const html =
      '<h1>A</h1><h2>B</h2><h3>C</h3><p><strong>b</strong><em>i</em><u>u</u><br /></p>' +
      '<ul><li>x</li></ul><ol><li>y</li></ol><blockquote>q</blockquote>';
    expect(sanitizeDocumentHtml(html)).toBe(html);
  });

  it('drops style attributes and disallowed tags but keeps their text', () => {
    expect(sanitizeDocumentHtml('<p style="color:red"><span>text</span></p>')).toBe('<p>text</p>');
  });
});
