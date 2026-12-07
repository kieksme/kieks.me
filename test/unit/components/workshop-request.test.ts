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
    expect(html).toContain('Anfrage senden');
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
    expect(options).toEqual([...workshopTopics.de, 'Sonstiges']);
  });
});

describe('workshop request links', () => {
  it('WorkshopTopics links to the form in German and keeps mailto in English', async () => {
    const de = await renderView('../../../src/components/WorkshopTopics.astro', { locale: 'de' });
    expect(de).toContain('href="/workshop-anfrage"');
    expect(de).not.toContain('mailto:');
    const en = await renderView('../../../src/components/WorkshopTopics.astro', { locale: 'en' });
    expect(en).toContain('mailto:');
    expect(en).not.toContain('/workshop-anfrage');
  });

  it('German contact page links to the workshop form, English does not', async () => {
    const de = await renderView('../../../src/views/Contact.astro', { locale: 'de' });
    expect(de).toContain('href="/workshop-anfrage"');
    expect(de).toContain('name="contact"');
    const en = await renderView('../../../src/views/Contact.astro', { locale: 'en' });
    expect(en).not.toContain('/workshop-anfrage');
  });
});
