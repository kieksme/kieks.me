import * as swetrix from 'swetrix';

export interface SwetrixConfig {
  projectId: string;
  apiUrl: string;
}

export type SwetrixEvent =
  | 'CONTACT_CLICK'
  | 'CONTACT_FORM_SUBMIT'
  | 'MAIL_CLICK'
  | 'CTA_CLICK'
  | 'SERVICE_STORY_VIEW'
  | 'SERVICE_CTA_CLICK'
  | 'WORKSHOP_CLICK'
  | 'WORKSHOP_FORM_SUBMIT';

const CONTACT_PATHS = ['/kontakt', '/en/contact'];
const WORKSHOP_PATHS = ['/workshop-anfrage'];
export const SERVICE_SLUGS = ['ki-mcp', 'cloud-devops', 'entwicklung', 'beratung'];
/** Share of the story section, or of the viewport for sections taller than twice the viewport, that must be visible. */
const STORY_VISIBLE_RATIO = 0.5;
/** Fine steps so the callback also fires for tall sections that never reach a ratio of 0.5. */
const STORY_THRESHOLDS = Array.from({ length: 21 }, (_, i) => i / 20);

let initialized = false;
let listenersRegistered = false;

export type SwetrixEnvResult =
  | { status: 'complete'; config: SwetrixConfig }
  | { status: 'none' }
  | { status: 'partial'; missing: string[] };

/** Production defaults, used when neither PUBLIC_SWETRIX_* variable is set. */
export const DEFAULT_SWETRIX_PROJECT_ID = 'WLyuZFcf4lw1';
export const DEFAULT_SWETRIX_API_URL = 'https://analytics-api.kieks.me/log';

type SwetrixEnv = { PUBLIC_SWETRIX_PROJECT_ID?: string; PUBLIC_SWETRIX_API_URL?: string };

/**
 * Classifies the build variables: both usable, none set, or partial (naming the unset, empty or blank ones).
 * With `useDefaults` and no variable set, the production defaults apply.
 */
export const evaluateSwetrixEnv = (
  env: SwetrixEnv = import.meta.env,
  useDefaults: boolean = import.meta.env.PROD
): SwetrixEnvResult => {
  const projectId = env.PUBLIC_SWETRIX_PROJECT_ID?.trim();
  const apiUrl = env.PUBLIC_SWETRIX_API_URL?.trim();
  if (projectId && apiUrl) return { status: 'complete', config: { projectId, apiUrl } };
  const missing: string[] = [];
  if (!projectId) missing.push('PUBLIC_SWETRIX_PROJECT_ID');
  if (!apiUrl) missing.push('PUBLIC_SWETRIX_API_URL');
  if (missing.length === 2 && useDefaults) {
    return { status: 'complete', config: { projectId: DEFAULT_SWETRIX_PROJECT_ID, apiUrl: DEFAULT_SWETRIX_API_URL } };
  }
  return missing.length === 2 ? { status: 'none' } : { status: 'partial', missing };
};

/** Returns the config only when both values are non-empty (or the production defaults apply), otherwise null. */
export const getSwetrixConfig = (
  env: SwetrixEnv = import.meta.env,
  useDefaults: boolean = import.meta.env.PROD
): SwetrixConfig | null => {
  const result = evaluateSwetrixEnv(env, useDefaults);
  return result.status === 'complete' ? result.config : null;
};

/** Initialises Swetrix once; returns whether tracking is active. */
export const initSwetrix = (config: SwetrixConfig | null): boolean => {
  if (!config) return false;
  if (!initialized) {
    swetrix.init(config.projectId, { apiURL: config.apiUrl });
    initialized = true;
  }
  return true;
};

/** No-op until Swetrix is initialised. Metadata is only sent when given. */
export const trackEvent = (name: SwetrixEvent, meta?: Record<string, string>): void => {
  if (initialized) void swetrix.track(meta ? { ev: name, meta } : { ev: name });
};

/** No-op until Swetrix is initialised. */
export const trackPageview = (path: string): void => {
  if (initialized) swetrix.pageview({ payload: { pg: path } });
};

const isPathHref = (paths: string[], href: string, origin: string): boolean => {
  try {
    const url = new URL(href, origin);
    return url.origin === origin && paths.includes(url.pathname.replace(/\/+$/, ''));
  } catch {
    return false;
  }
};

/** Maps a click target to the events it should send. */
export const eventsForClick = (target: Element | null, origin: string): SwetrixEvent[] => {
  const events: SwetrixEvent[] = [];
  if (target?.closest('[data-swetrix-cta]')) events.push('CTA_CLICK');
  const href = target?.closest('a')?.getAttribute('href');
  if (href) {
    if (href.toLowerCase().startsWith('mailto:')) events.push('MAIL_CLICK');
    else if (isPathHref(CONTACT_PATHS, href, origin)) events.push('CONTACT_CLICK');
    else if (isPathHref(WORKSHOP_PATHS, href, origin)) events.push('WORKSHOP_CLICK');
  }
  return events;
};

/** Maps a click on a service story button to SERVICE_CTA_CLICK with the (known) service slug as metadata. */
export const serviceEventsForClick = (
  target: Element | null
): { name: SwetrixEvent; meta: Record<string, string> }[] => {
  const service = target?.closest('[data-swetrix-service]')?.getAttribute('data-swetrix-service');
  return service && SERVICE_SLUGS.includes(service) ? [{ name: 'SERVICE_CTA_CLICK', meta: { service } }] : [];
};

/** Maps a submit target to the events it should send. */
export const eventsForSubmit = (target: Element | null): SwetrixEvent[] =>
  target?.matches('form[name="contact"]')
    ? ['CONTACT_FORM_SUBMIT']
    : target?.matches('form[name="workshop-request"]')
      ? ['WORKSHOP_FORM_SUBMIT']
      : [];

/** Registers the delegated listeners once; they survive View Transitions as they live on document. */
export const registerEventListeners = (doc: Document = document): void => {
  if (listenersRegistered) return;
  listenersRegistered = true;
  doc.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    eventsForClick(target, doc.location.origin).forEach((name) => trackEvent(name));
    serviceEventsForClick(target).forEach(({ name, meta }) => trackEvent(name, meta));
  });
  doc.addEventListener('submit', (e) => {
    eventsForSubmit(e.target as Element | null).forEach((name) => trackEvent(name));
  });
};

const seenStories = new Set<string>();
let storyObserver: IntersectionObserver | undefined;

/** Sends SERVICE_STORY_VIEW at most once per service and page view; call again after each page load. */
export const observeStories = (doc: Document = document): void => {
  storyObserver?.disconnect();
  seenStories.clear();
  if (typeof IntersectionObserver === 'undefined') return;
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        const service = entry.target.getAttribute('data-swetrix-story');
        if (!service || !SERVICE_SLUGS.includes(service) || seenStories.has(service)) continue;
        const needed =
          Math.min(entry.boundingClientRect.height, entry.rootBounds?.height ?? Infinity) * STORY_VISIBLE_RATIO;
        if (!entry.isIntersecting || entry.intersectionRect.height < needed) continue;
        seenStories.add(service);
        observer.unobserve(entry.target);
        trackEvent('SERVICE_STORY_VIEW', { service });
      }
    },
    { threshold: STORY_THRESHOLDS }
  );
  storyObserver = observer;
  doc.querySelectorAll('[data-swetrix-story]').forEach((el) => observer.observe(el));
};
