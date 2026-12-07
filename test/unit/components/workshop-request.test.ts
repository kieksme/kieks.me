import { describe, it, expect, vi, beforeEach } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';
import { workshopTopics } from '../../../src/content-model/workshops';

const strip = (html: string) => html.replace(/ data-astro-[a-z0-9-]+(="[^"]*")?/g, '');

const renderView = async (path: string, props: Record<string, unknown>) => {
  vi.resetModules();
  vi.doMock('~/layouts/PageLayout.astro', async () => import('./stub-layout.astro'));
  const { default: View } = await import(/* @vite-ignore */ path);
  const container = await AstroContainer.create();
  return strip(await container.renderToString(View, { props, request: new Request('http://localhost/x') }));
};

describe('workshop request form', () => {
  beforeEach(() => vi.resetModules());

  it('renders the netlify form with hidden form-name and honeypot', async () => {
    const html = await renderView('../../../src/views/WorkshopRequest.astro', {});
    expect(html.match(/<form/g)).toHaveLength(1);
    expect(html).toContain('name="workshop-request"');
    expect(html).toContain('data-netlify="true"');
    expect(html).toContain('netlify-honeypot="bot-field"');
    expect(html).toContain('action="/kontakt-erfolgreich"');
    expect(html).toMatch(/<input type="hidden" name="form-name" value="workshop-request"/);
    expect(html).toContain('name="bot-field"');
    expect(html).toContain('Erstgespräch anfragen');
  });

  it('has labelled fields and required flags', async () => {
    const html = await renderView('../../../src/views/WorkshopRequest.astro', {});
    const required = ['first-name', 'last-name', 'email', 'topic', 'participants', 'format', 'datenschutz'];
    const optional = ['company', 'timeframe', 'message'];
    for (const id of [...required, ...optional]) {
      expect(html).toContain(`for="${id}"`);
      const tag = html.match(new RegExp(`<(?:input|select|textarea)[^>]*id="${id}"[^>]*>`))?.[0] ?? '';
      expect(tag, id).toContain(`name="${id}"`);
      expect(/\brequired\b/.test(tag), id).toBe(required.includes(id));
    }
    expect(html).toMatch(/id="email"[^>]*type="email"|type="email"[^>]*id="email"/);
    expect(html).toMatch(/<input[^>]*id="participants"[^>]*min="1"|<input[^>]*min="1"[^>]*id="participants"/);
  });

  it('offers exactly the workshop topics plus Sonstiges', async () => {
    const html = await renderView('../../../src/views/WorkshopRequest.astro', {});
    const select = html.match(/<select[^>]*id="topic"[\s\S]*?<\/select>/)?.[0] ?? '';
    const options = [...select.matchAll(/<option value="([^"]+)"/g)].map((m) => m[1]);
    expect(options).toEqual([...workshopTopics.de.map((t) => t.title), 'Sonstiges']);
  });
});

describe('workshop data', () => {
  it('has unique slugs, identical across locales and in the same order', () => {
    const de = workshopTopics.de.map((t) => t.slug);
    expect(new Set(de).size).toBe(de.length);
    expect(workshopTopics.en.map((t) => t.slug)).toEqual(de);
    for (const t of [...workshopTopics.de, ...workshopTopics.en]) {
      expect(t.slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
      expect(t.points.length).toBeGreaterThan(0);
    }
  });
});

describe('workshop request preselection', () => {
  const runScript = async (search: string) => {
    const html = await renderView('../../../src/views/WorkshopRequest.astro', {});
    const code = html.match(/<script[^>]*>([\s\S]*?)<\/script>/)?.[1] ?? '';
    const blocks = workshopTopics.de.map((t) => ({
      hidden: true,
      slug: t.slug,
      getAttribute: () => t.slug,
      querySelector: () => ({ textContent: t.title }),
    }));
    const select = {
      selectedIndex: 0,
      options: [{ value: '' }, ...workshopTopics.de.map((t) => ({ value: t.title })), { value: 'Sonstiges' }],
    };
    const doc = {
      querySelectorAll: () => blocks,
      getElementById: (id: string) => (id === 'topic' ? select : null),
      addEventListener: vi.fn(),
    };
    new Function('window', 'document', code)({ location: { search } }, doc);
    return { blocks, select, doc };
  };

  it('selects the option and shows the block for a valid slug', async () => {
    const { blocks, select, doc } = await runScript('?workshop=iac-cicd');
    expect(select.selectedIndex).toBe(workshopTopics.de.findIndex((t) => t.slug === 'iac-cicd') + 1);
    expect(blocks.filter((b) => !b.hidden).map((b) => b.slug)).toEqual(['iac-cicd']);
    expect(doc.addEventListener).toHaveBeenCalledWith('astro:page-load', expect.any(Function));
  });

  it.each(['', '?workshop=x', '?workshop=%3Cscript%3E'])('changes nothing for %j', async (search) => {
    const { blocks, select } = await runScript(search);
    expect(select.selectedIndex).toBe(0);
    expect(blocks.every((b) => b.hidden)).toBe(true);
  });
});

describe('workshop request links', () => {
  it('WorkshopTopics renders details with request links in German and keeps mailto in English', async () => {
    const de = await renderView('../../../src/components/WorkshopTopics.astro', { locale: 'de' });
    expect(de).toContain('href="/workshop-anfrage"');
    expect(de).not.toContain('mailto:');
    expect(de.match(/<details/g)).toHaveLength(workshopTopics.de.length);
    for (const t of workshopTopics.de) {
      expect(de).toContain(`href="/workshop-anfrage?workshop=${t.slug}"`);
      expect(de).toContain(t.summary);
      expect(de).toContain(t.points[0]);
      expect(de).toContain(t.audience);
    }
    expect(de).toContain('<summary');
    const en = await renderView('../../../src/components/WorkshopTopics.astro', { locale: 'en' });
    expect(en).toContain('mailto:');
    expect(en).not.toContain('/workshop-anfrage');
    expect(en.match(/<details/g)).toHaveLength(workshopTopics.en.length);
    for (const t of workshopTopics.en) expect(en).toContain(t.summary);
  });

  it('WorkshopRequest renders a hidden detail block per slug and the inline script', async () => {
    const html = await renderView('../../../src/views/WorkshopRequest.astro', {});
    for (const t of workshopTopics.de) {
      expect(html).toMatch(new RegExp(`<section[^>]*hidden[^>]*data-workshop-detail="${t.slug}"`));
    }
    expect(html).toContain('<script');
    expect(html).toContain('Erstgespräch');
  });

  it('German contact page links to the workshop form, English does not', async () => {
    const de = await renderView('../../../src/views/Contact.astro', { locale: 'de' });
    expect(de).toContain('href="/workshop-anfrage"');
    expect(de).toContain('name="contact"');
    const en = await renderView('../../../src/views/Contact.astro', { locale: 'en' });
    expect(en).not.toContain('/workshop-anfrage');
  });
});
