import { describe, it, expect } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import ToBlogLink from '../../../src/components/blog/ToBlogLink.astro';

const render = async (url: string) => {
  const container = await AstroContainer.create();
  return container.renderToString(ToBlogLink, { request: new Request(url) });
};

describe('ToBlogLink', () => {
  it('ist auf deutschen Seiten deutsch', async () => {
    const html = await render('http://localhost/blog/beitrag');
    expect(html).toContain('Zurück zum Blog');
    expect(html).not.toContain('Back to');
  });

  it('ist unter /en englisch', async () => {
    expect(await render('http://localhost/en/blog/post')).toContain('Back to blog');
  });
});
