import { describe, expect, it } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import SiteSearch from '../../../src/components/common/SiteSearch.astro';
import Header from '../../../src/components/ui/organisms/Header.astro';

const render = async (component: Parameters<AstroContainer['renderToString']>[0], url: string) => {
  const container = await AstroContainer.create();
  return container.renderToString(component, { request: new Request(url) });
};

describe('Seitensuche', () => {
  it('Header rendert den Trigger mit DE/EN aria-label', async () => {
    const de = await render(Header, 'http://localhost/');
    const en = await render(Header, 'http://localhost/en');
    expect(de).toContain('aria-label="Suche öffnen"');
    expect(en).toContain('aria-label="Open search"');
    expect(de).toContain('aria-keyshortcuts="Control+K Meta+K"');
    expect(de.match(/data-site-search-trigger/g)).toHaveLength(1);
  });

  it('Trigger ist ohne JavaScript versteckt', async () => {
    const html = await render(SiteSearch, 'http://localhost/');
    expect(html).toMatch(/<button[^>]*type="button"[^>]*hidden[^>]*data-site-search-trigger/);
    expect(html).toContain('aria-haspopup="dialog"');
  });

  it('Dialog hat die geforderten ARIA-Attribute', async () => {
    const html = await render(SiteSearch, 'http://localhost/en');
    expect(html).toContain('<dialog');
    expect(html).toContain('aria-label="Site search"');
    expect(html).toContain('type="search"');
    expect(html).toContain('role="combobox"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-controls="site-search-results"');
    expect(html).toContain('aria-activedescendant');
    expect(html).toContain('role="listbox"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain('aria-label="Close search"');
    expect(html).toContain('<label for="site-search-input"');
  });
});
