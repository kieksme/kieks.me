import { beforeEach, describe, expect, it, vi } from 'vitest';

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
        if (sel === '[data-swetrix-service]' && 'data-swetrix-service' in c.attrs) return asEl(c);
      }
      return null;
    },
    getAttribute: (name: string) => n.attrs[name] ?? null,
    matches: (sel: string) =>
      n.tag === 'form' && sel.split(',').some((part) => part.trim() === `form[name="${n.attrs.name}"]`),
  }) as unknown as Element;
// A link (optionally a CTA) with an inner span as click target.
const link = (href: string, cta = false) =>
  asEl(node('span', {}, node('a', { href, ...(cta ? { 'data-swetrix-cta': '' } : {}) })));

beforeEach(() => {
  vi.clearAllMocks();
  vi.unstubAllEnvs();
});

describe('swetrix production defaults', () => {
  const P = 'PUBLIC_SWETRIX_PROJECT_ID';
  const A = 'PUBLIC_SWETRIX_API_URL';
  const defaults = { projectId: 'WLyuZFcf4lw1', apiUrl: 'https://analytics-api.kieks.me/log' };

  it('uses the defaults with useDefaults and an empty env', async () => {
    const { evaluateSwetrixEnv, getSwetrixConfig } = await load();
    expect(evaluateSwetrixEnv({}, true)).toEqual({ status: 'complete', config: defaults });
    expect(evaluateSwetrixEnv({ [P]: ' ', [A]: '' }, true)).toEqual({ status: 'complete', config: defaults });
    expect(getSwetrixConfig({}, true)).toEqual(defaults);
  });

  it('lets env values win over the defaults', async () => {
    const { evaluateSwetrixEnv } = await load();
    expect(evaluateSwetrixEnv({ [P]: 'abc', [A]: 'https://a.example/log' }, true)).toEqual({
      status: 'complete',
      config: { projectId: 'abc', apiUrl: 'https://a.example/log' },
    });
  });

  it('stays partial with one variable even with useDefaults', async () => {
    const { evaluateSwetrixEnv, getSwetrixConfig } = await load();
    expect(evaluateSwetrixEnv({ [P]: 'abc' }, true)).toEqual({ status: 'partial', missing: [A] });
    expect(getSwetrixConfig({ [A]: 'https://a.example/log' }, true)).toBeNull();
  });

  it('has no tracking without useDefaults', async () => {
    const { evaluateSwetrixEnv, getSwetrixConfig } = await load();
    expect(evaluateSwetrixEnv({}, false)).toEqual({ status: 'none' });
    expect(getSwetrixConfig({}, false)).toBeNull();
  });
});

describe('evaluateSwetrixEnv', () => {
  const P = 'PUBLIC_SWETRIX_PROJECT_ID';
  const A = 'PUBLIC_SWETRIX_API_URL';

  it('is none when both are unset', async () => {
    const { evaluateSwetrixEnv } = await load();
    expect(evaluateSwetrixEnv({})).toEqual({ status: 'none' });
  });

  it('is partial naming the missing variable', async () => {
    const { evaluateSwetrixEnv } = await load();
    expect(evaluateSwetrixEnv({ [P]: 'abc' })).toEqual({ status: 'partial', missing: [A] });
    expect(evaluateSwetrixEnv({ [A]: 'https://a.example/log' })).toEqual({ status: 'partial', missing: [P] });
    expect(evaluateSwetrixEnv({ [P]: 'abc', [A]: '' })).toEqual({ status: 'partial', missing: [A] });
    expect(evaluateSwetrixEnv({ [P]: '   ', [A]: 'https://a.example/log' })).toEqual({
      status: 'partial',
      missing: [P],
    });
  });

  it('is complete with trimmed values', async () => {
    const { evaluateSwetrixEnv } = await load();
    expect(evaluateSwetrixEnv({ [P]: ' abc ', [A]: ' https://a.example/log ' })).toEqual({
      status: 'complete',
      config: { projectId: 'abc', apiUrl: 'https://a.example/log' },
    });
  });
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
    expect(click(link('/workshop-anfrage'))).toEqual(['WORKSHOP_CLICK']);
    expect(click(link('/kontakt?a=1'))).toEqual(['CONTACT_CLICK']);
    expect(click(link('https://kieks.me/kontakt'))).toEqual(['CONTACT_CLICK']);
    expect(click(link('https://evil.example/kontakt'))).toEqual([]);
    expect(click(link('mailto:hallo@example.invalid'))).toEqual(['MAIL_CLICK']);
    expect(click(link('/kontakt', true))).toEqual(['CTA_CLICK', 'CONTACT_CLICK']);
    expect(click(link('/trainings/x', true))).toEqual(['CTA_CLICK']);
    expect(click(link('/impressum'))).toEqual([]);
    expect(click(asEl(node('p')))).toEqual([]);
    expect(eventsForSubmit(asEl(node('form', { name: 'contact' })))).toEqual(['CONTACT_FORM_SUBMIT']);
    expect(eventsForSubmit(asEl(node('form', { name: 'workshop-request' })))).toEqual(['WORKSHOP_FORM_SUBMIT']);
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

describe('swetrix integration', () => {
  const logger = { warn: vi.fn(), info: vi.fn() };
  const injected = async (env: Record<string, string | undefined>, command = 'dev') => {
    const { swetrixIntegration } = await import('../../../src/integrations/swetrix');
    const injectScript = vi.fn();
    await (swetrixIntegration(env).hooks['astro:config:setup'] as (o: unknown) => void)({
      injectScript,
      logger,
      command,
    });
    return injectScript;
  };

  it('injects no script without full config', async () => {
    expect(await injected({})).not.toHaveBeenCalled();
    expect(await injected({ PUBLIC_SWETRIX_PROJECT_ID: 'only-id', PUBLIC_SWETRIX_API_URL: '' })).not.toHaveBeenCalled();
    expect(await injected({ PUBLIC_SWETRIX_API_URL: config.apiUrl })).not.toHaveBeenCalled();
  });

  it('warns naming only the missing variable on partial config', async () => {
    await injected({ PUBLIC_SWETRIX_PROJECT_ID: 'abc' });
    expect(logger.warn).toHaveBeenCalledTimes(1);
    const message = logger.warn.mock.calls[0][0] as string;
    expect(message).toContain('PUBLIC_SWETRIX_API_URL');
    expect(message).not.toContain('PUBLIC_SWETRIX_PROJECT_ID');
  });

  it('only logs info when nothing is set', async () => {
    await injected({});
    expect(logger.warn).not.toHaveBeenCalled();
    expect(logger.info).toHaveBeenCalledTimes(1);
  });

  it('injects the script with the production defaults on build only', async () => {
    const built = await injected({}, 'build');
    expect(built).toHaveBeenCalledTimes(1);
    expect(logger.info).not.toHaveBeenCalled();
    for (const command of ['dev', 'preview', 'sync']) {
      expect(await injected({}, command)).not.toHaveBeenCalled();
    }
  });

  it('injects the tracking entry once when both values are set', async () => {
    const injectScript = await injected({
      PUBLIC_SWETRIX_PROJECT_ID: config.projectId,
      PUBLIC_SWETRIX_API_URL: config.apiUrl,
    });
    expect(injectScript).toHaveBeenCalledTimes(1);
    expect(logger.warn).not.toHaveBeenCalled();
    expect(injectScript.mock.calls[0][0]).toBe('page');
    expect(injectScript.mock.calls[0][1]).toContain('~/scripts/tracking');
  });
});

describe('service events', () => {
  const serviceButton = (slug: string) =>
    asEl(node('span', {}, node('a', { href: '/kontakt', 'data-swetrix-service': slug })));

  it('maps a service button click to SERVICE_CTA_CLICK with the slug', async () => {
    const { serviceEventsForClick } = await load();
    expect(serviceEventsForClick(serviceButton('ki-mcp'))).toEqual([
      { name: 'SERVICE_CTA_CLICK', meta: { service: 'ki-mcp' } },
    ]);
    expect(serviceEventsForClick(serviceButton('beratung'))).toHaveLength(1);
  });

  it('ignores unknown or empty slugs and other elements', async () => {
    const { serviceEventsForClick, eventsForClick } = await load();
    expect(serviceEventsForClick(serviceButton('unbekannt'))).toEqual([]);
    expect(serviceEventsForClick(serviceButton(''))).toEqual([]);
    expect(serviceEventsForClick(asEl(node('p')))).toEqual([]);
    expect(serviceEventsForClick(null)).toEqual([]);
    // the story button is not a data-swetrix-cta, so no CTA_CLICK; the contact link still counts
    expect(eventsForClick(serviceButton('ki-mcp'), origin)).toEqual(['CONTACT_CLICK']);
  });

  it('sends metadata only when given and only after init', async () => {
    const { initSwetrix, trackEvent } = await load();
    trackEvent('SERVICE_CTA_CLICK', { service: 'ki-mcp' });
    expect(mocks.track).not.toHaveBeenCalled();
    initSwetrix(config);
    trackEvent('SERVICE_CTA_CLICK', { service: 'ki-mcp' });
    trackEvent('CTA_CLICK');
    expect(mocks.track.mock.calls).toEqual([
      [{ ev: 'SERVICE_CTA_CLICK', meta: { service: 'ki-mcp' } }],
      [{ ev: 'CTA_CLICK' }],
    ]);
  });

  it('delegated click listener sends the service event with metadata', async () => {
    const { initSwetrix, registerEventListeners } = await load();
    const handlers: Record<string, (e: unknown) => void> = {};
    const doc = {
      location: { origin },
      addEventListener: (type: string, fn: (e: unknown) => void) => (handlers[type] = fn),
    } as unknown as Document;
    initSwetrix(config);
    registerEventListeners(doc);
    handlers.click({ target: serviceButton('entwicklung') });
    expect(mocks.track.mock.calls).toEqual([
      [{ ev: 'CONTACT_CLICK' }],
      [{ ev: 'SERVICE_CTA_CLICK', meta: { service: 'entwicklung' } }],
    ]);
  });
});

describe('story view', () => {
  type Entry = {
    isIntersecting: boolean;
    target: Element;
    boundingClientRect?: { height: number };
    intersectionRect?: { height: number };
    rootBounds?: { height: number };
  };
  const section = (slug: string) => ({ getAttribute: () => slug }) as unknown as Element;

  const setup = async (slugs: string[]) => {
    let callback: (entries: Entry[]) => void = () => {};
    let options: IntersectionObserverInit | undefined;
    const observed: Element[] = [];
    vi.stubGlobal(
      'IntersectionObserver',
      class {
        constructor(cb: (entries: Entry[]) => void, opts?: IntersectionObserverInit) {
          callback = cb;
          options = opts;
        }
        observe = (el: Element) => observed.push(el);
        unobserve = vi.fn();
        disconnect = vi.fn();
      }
    );
    const mod = await load();
    mod.initSwetrix(config);
    const els = slugs.map(section);
    mod.observeStories({ querySelectorAll: () => els } as unknown as Document);
    return { callback: (e: Entry[]) => callback(e), options: () => options, observed, els };
  };

  // Short section (400 px) in a 800 px viewport.
  const hit = (el: Element, visible: number, height = 400): Entry => ({
    isIntersecting: visible > 0,
    target: el,
    boundingClientRect: { height },
    intersectionRect: { height: visible },
    rootBounds: { height: 800 },
  });

  it('sends SERVICE_STORY_VIEW once per service when half of the section is visible', async () => {
    const s = await setup(['ki-mcp']);
    expect(s.observed).toEqual(s.els);
    s.callback([hit(s.els[0], 0)]);
    s.callback([hit(s.els[0], 150)]);
    expect(mocks.track).not.toHaveBeenCalled();
    s.callback([hit(s.els[0], 200)]);
    s.callback([hit(s.els[0], 400)]);
    expect(mocks.track.mock.calls).toEqual([[{ ev: 'SERVICE_STORY_VIEW', meta: { service: 'ki-mcp' } }]]);
  });

  it('counts a tall section once half of the viewport shows it', async () => {
    const s = await setup(['beratung']);
    // 2000 px section: 40 % of the viewport is not enough, 50 % is
    s.callback([hit(s.els[0], 300, 2000)]);
    expect(mocks.track).not.toHaveBeenCalled();
    s.callback([hit(s.els[0], 400, 2000)]);
    s.callback([hit(s.els[0], 800, 2000)]);
    expect(mocks.track.mock.calls).toEqual([[{ ev: 'SERVICE_STORY_VIEW', meta: { service: 'beratung' } }]]);
  });

  it('ignores unknown slugs and does nothing without IntersectionObserver', async () => {
    const s = await setup(['unbekannt']);
    s.callback([hit(s.els[0], 400)]);
    expect(mocks.track).not.toHaveBeenCalled();
    vi.unstubAllGlobals();
    const { observeStories } = await load();
    expect(() => observeStories({} as unknown as Document)).not.toThrow();
  });
});
