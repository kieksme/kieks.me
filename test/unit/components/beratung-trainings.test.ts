import { describe, it, expect, vi, beforeEach } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import type { CmsBuildContent } from '../../../src/utils/payload-build';

const content = (trainings: unknown[]): CmsBuildContent =>
  ({
    enabled: true,
    pages: [],
    posts: [],
    media: {},
    authors: [{ id: 1, _status: 'published', slug: 'trainer', name: 'Public Person' }],
    site: { trainings },
  }) as unknown as CmsBuildContent;
const training = (id: number, slug: string, title: string) => ({
  id,
  _status: 'published',
  slug,
  title,
  summary: 'Praktisch lernen',
  trainers: [1],
  deliveryLanguages: ['de'],
});

const render = async (data: CmsBuildContent, locale: 'de' | 'en' = 'de') => {
  vi.resetModules();
  vi.doMock('../../../src/utils/payload-build', async (original) => ({
    ...(await original<object>()),
    loadCmsBuildContent: async () => data,
  }));
  vi.doMock('~/layouts/PageLayout.astro', async () => import('./stub-layout.astro'));
  const { default: Page } = await import('../../../src/views/ServiceConsulting.astro');
  const container = await AstroContainer.create();
  const html = await container.renderToString(Page, {
    props: { locale },
    request: new Request('http://localhost/leistungen/beratung'),
  });
  // Drop dev-only source annotations so the markup assertions stay readable
  return html.replace(/ data-astro-[a-z0-9-]+(="[^"]*")?/g, '');
};

describe('/leistungen/beratung trainings section', () => {
  beforeEach(() => vi.resetModules());
  it('lists published trainings as h3 teasers in a ul and links to /trainings', async () => {
    const html = await render(
      content([training(7, 'ki-praxis', 'KI Praxis'), training(8, 'cloud-basics', 'Cloud Basics')])
    );
    expect(html).toContain('>Trainings</h2>');
    expect(html).toMatch(/<h3[^>]*>\s*<a href="\/trainings\/ki-praxis">\s*KI Praxis\s*<\/a>\s*<\/h3>/);
    expect(html).toContain('href="/trainings/cloud-basics"');
    expect(html).toMatch(/<ul[^>]*>\s*<li>\s*<article class="training-teaser/);
    expect(html).toContain('href="/trainings"');
    expect(html.indexOf('Workshops</h2>')).toBeLessThan(html.indexOf('>Trainings</h2>'));
    expect(html.indexOf('>Trainings</h2>')).toBeLessThan(html.indexOf('Unsere Haltung'));
  });
  it('omits the section on the English page', async () => {
    const html = await render(content([training(7, 'ki-praxis', 'KI Praxis')]), 'en');
    expect(html).not.toContain('>Trainings</h2>');
    expect(html).toContain('Workshops</h2>');
  });
  it('omits the section without trainings', async () => {
    const html = await render(content([]));
    expect(html).not.toContain('>Trainings</h2>');
    expect(html).toContain('Workshops</h2>');
  });
});
