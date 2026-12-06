import { describe, expect, it } from 'vitest';
import { escapeHtml, nextIndex, sanitizeExcerpt } from '../../../src/utils/site-search';

describe('site-search helper', () => {
  it('escapeHtml escapes markup characters', () => {
    expect(escapeHtml(`<img src=x onerror="a">&'`)).toBe('&lt;img src=x onerror=&quot;a&quot;&gt;&amp;&#39;');
  });

  it('sanitizeExcerpt keeps only <mark>', () => {
    expect(sanitizeExcerpt('a <mark>hit</mark> <script>x</script> <b>y</b>')).toBe(
      'a <mark>hit</mark> &lt;script&gt;x&lt;/script&gt; &lt;b&gt;y&lt;/b&gt;'
    );
  });

  it('nextIndex wraps around', () => {
    expect(nextIndex(-1, 1, 3)).toBe(0);
    expect(nextIndex(-1, -1, 3)).toBe(2);
    expect(nextIndex(2, 1, 3)).toBe(0);
    expect(nextIndex(0, -1, 3)).toBe(2);
    expect(nextIndex(1, 1, 3)).toBe(2);
    expect(nextIndex(0, 1, 0)).toBe(-1);
  });
});
