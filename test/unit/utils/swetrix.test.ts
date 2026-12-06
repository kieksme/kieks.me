import { beforeEach, describe, expect, it, vi } from 'vitest';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';

const mocks = vi.hoisted(() => ({ init: vi.fn(), track: vi.fn(), pageview: vi.fn() }));
vi.mock('swetrix', () => mocks);

const load = async () => {
  vi.resetModules();
  return import('../../../src/utils/swetrix');
};
const config = { projectId: 'WLyuZFcf4lw1', apiUrl: 'https://analytics.kieks.me/log' };
const origin = 'https://kieks.me';
// Minimal DOM stand-in (no DOM environment in this repo): an element with attributes and ancestors.
type Fake = { attrs: Record<string, string>; tag: string; parent?: Fake };
const node = (tag: string, attrs: Record<string, string> = {}, parent?: Fake): Fake => ({ tag, attrs, parent });
const asEl = (n: Fake) =>
  ({
    closest: (sel: string) => {
      for (let c: Fake | undefined = n; c; c = c.parent) {
        if (sel === 'a' && c.tag === 'a') return asEl(c);
        if (sel === '[data-swetrix-cta]' && 'data-swetrix-cta' in c.attrs) return asEl(c);
      }
      return null;
    },
    getAttribute: (name: string) => n.attrs[name] ?? null,
    matches: (sel: string) => sel === 'form[name="contact"]' && n.tag === 'form' && n.attrs.name === 'contact',
  }) as unknown as Element;
// A link (optionally a CTA) with an inner span as click target.
const link = (href: string, cta = false) =>
  asEl(node('span', {}, node('a', { href, ...(cta ? { 'data-swetrix-cta': '' } : {}) })));

beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

describe('swetrix config', () => {
  it('returns null for missing, empty or partial values', async () => {
    const { getSwetrixConfig } = await load();
    expect(getSwetrixConfig({})).toBeNull();
    expect(getSwetrixConfig({ PUBLIC_SWETRIX_PROJECT_ID: '', PUBLIC_SWETRIX_API_URL: '' })).toBeNull();
    expect(getSwetrixConfig({ PUBLIC_SWETRIX_PROJECT_ID: 'x' })).toBeNull();
    expect(getSwetrixConfig({ PUBLIC_SWETRIX_API_URL: 'https://a.example/log' })).toBeNull();
  });

  it('does not initialise without config and sends no events', async () => {
    const { initSwetrix, trackEvent, trackPageview } = await load();
    expect(initSwetrix(null)).toBe(false);
    trackEvent('CTA_CLICK');
    trackPageview('/');
    expect(mocks.init).not.toHaveBeenCalled();
    expect(mocks.track).not.toHaveBeenCalled();
    expect(mocks.pageview).not.toHaveBeenCalled();
  });

  it('initialises once with project id and apiURL', async () => {
    const { getSwetrixConfig, initSwetrix, trackEvent, trackPageview } = await load();
    const cfg = getSwetrixConfig({
      PUBLIC_SWETRIX_PROJECT_ID: config.projectId,
      PUBLIC_SWETRIX_API_URL: config.apiUrl,
    });
    expect(cfg).toEqual(config);
    expect(initSwetrix(cfg)).toBe(true);
    expect(initSwetrix(cfg)).toBe(true);
    expect(mocks.init).toHaveBeenCalledTimes(1);
    expect(mocks.init).toHaveBeenCalledWith('WLyuZFcf4lw1', { apiURL: 'https://analytics.kieks.me/log' });
    trackEvent('MAIL_CLICK');
    trackPageview('/x');
    expect(mocks.track).toHaveBeenCalledWith({ ev: 'MAIL_CLICK' });
    expect(mocks.pageview).toHaveBeenCalledWith({ payload: { pg: '/x' } });
  });
});

describe('event mapping', () => {
  it('maps contact links, mailto, CTAs, forms and ignores other links', async () => {
    const { eventsForClick, eventsForSubmit } = await load();
    const click = (el: Element) => eventsForClick(el, origin);
    expect(click(link('/kontakt'))).toEqual(['CONTACT_CLICK']);
    expect(click(link('/en/contact#form'))).toEqual(['CONTACT_CLICK']);
    expect(click(link('/kontakt?a=1'))).toEqual(['CONTACT_CLICK']);
    expect(click(link('https://kieks.me/kontakt'))).toEqual(['CONTACT_CLICK']);
    expect(click(link('https://evil.example/kontakt'))).toEqual([]);
    expect(click(link('mailto:hallo@example.invalid'))).toEqual(['MAIL_CLICK']);
    expect(click(link('/kontakt', true))).toEqual(['CTA_CLICK', 'CONTACT_CLICK']);
    expect(click(link('/trainings/x', true))).toEqual(['CTA_CLICK']);
    expect(click(link('/impressum'))).toEqual([]);
    expect(click(asEl(node('p')))).toEqual([]);
    expect(eventsForSubmit(asEl(node('form', { name: 'contact' })))).toEqual(['CONTACT_FORM_SUBMIT']);
    expect(eventsForSubmit(asEl(node('form', { name: 'newsletter' })))).toEqual([]);
  });

  it('delegates click and submit from document only when initialised', async () => {
    const { initSwetrix, registerEventListeners } = await load();
    const handlers: Record<string, (e: unknown) => void> = {};
    const doc = {
      location: { origin },
      addEventListener: (type: string, fn: (e: unknown) => void) => (handlers[type] = fn),
    } as unknown as Document;
    registerEventListeners(doc);
    handlers.click({ target: link('mailto:a@example.invalid') });
    expect(mocks.track).not.toHaveBeenCalled();
    initSwetrix(config);
    handlers.click({ target: link('mailto:a@example.invalid') });
    handlers.submit({ target: asEl(node('form', { name: 'contact' })) });
    expect(mocks.track.mock.calls).toEqual([[{ ev: 'MAIL_CLICK' }], [{ ev: 'CONTACT_FORM_SUBMIT' }]]);
  });
});

describe('listener registration', () => {
  it('registers delegated listeners only once', async () => {
    const { initSwetrix, registerEventListeners } = await load();
    const handlers: Record<string, ((e: unknown) => void)[]> = { click: [], submit: [] };
    const doc = {
      location: { origin },
      addEventListener: (type: string, fn: (e: unknown) => void) => handlers[type].push(fn),
    } as unknown as Document;
    initSwetrix(config);
    registerEventListeners(doc);
    registerEventListeners(doc);
    expect(handlers.click).toHaveLength(1);
    handlers.click.forEach((fn) => fn({ target: link('mailto:a@example.invalid') }));
    expect(mocks.track).toHaveBeenCalledTimes(1);
  });
});

describe('Analytics.astro', () => {
  const render = async () => {
    const { default: Analytics } = await import('../../../src/components/common/Analytics.astro');
    // The module script src carries the checkout path, which may contain the job name.
    return (await (await AstroContainer.create()).renderToString(Analytics)).replace(/src="[^"]*"/g, 'src=""');
  };

  it('renders no swetrix markup without full config', async () => {
    vi.stubEnv('PUBLIC_SWETRIX_PROJECT_ID', 'only-id');
    vi.stubEnv('PUBLIC_SWETRIX_API_URL', '');
    const html = await render();
    expect(html).not.toMatch(/swetrix|noscript|analytics-config/i);
  });

  it('renders the config when both values are set', async () => {
    vi.stubEnv('PUBLIC_SWETRIX_PROJECT_ID', config.projectId);
    vi.stubEnv('PUBLIC_SWETRIX_API_URL', config.apiUrl);
    const html = await render();
    expect(html).toContain('analytics-config');
    expect(html).toContain('WLyuZFcf4lw1');
    expect(html).toContain('https://analytics.kieks.me/log');
    expect(html).not.toMatch(/noscript/i);
  });
});
