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
  | 'WORKSHOP_CLICK'
  | 'WORKSHOP_FORM_SUBMIT';

const CONTACT_PATHS = ['/kontakt', '/en/contact'];
const WORKSHOP_PATHS = ['/workshop-anfrage'];

let initialized = false;
let listenersRegistered = false;

/** Returns the config only when both values are non-empty, otherwise null (tracking off). */
export const getSwetrixConfig = (
  env: { PUBLIC_SWETRIX_PROJECT_ID?: string; PUBLIC_SWETRIX_API_URL?: string } = import.meta.env
): SwetrixConfig | null => {
  const projectId = env.PUBLIC_SWETRIX_PROJECT_ID?.trim();
  const apiUrl = env.PUBLIC_SWETRIX_API_URL?.trim();
  return projectId && apiUrl ? { projectId, apiUrl } : null;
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

/** No-op until Swetrix is initialised. */
export const trackEvent = (name: SwetrixEvent): void => {
  if (initialized) void swetrix.track({ ev: name });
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
    eventsForClick(e.target as Element | null, doc.location.origin).forEach(trackEvent);
  });
  doc.addEventListener('submit', (e) => {
    eventsForSubmit(e.target as Element | null).forEach(trackEvent);
  });
};
