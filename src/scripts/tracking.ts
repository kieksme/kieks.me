import { initSwetrix, registerEventListeners, trackPageview, type SwetrixConfig } from '~/utils/swetrix';

/** Loaded lazily by Analytics.astro only when tracking is configured. Runs once, also across View Transitions. */
export const startTracking = (config: SwetrixConfig): void => {
  if (!initSwetrix(config)) return;
  registerEventListeners();
  // This chunk loads asynchronously, so the initial astro:page-load may already have fired: track the initial page
  // directly and de-duplicate by ClientRouter history index + path, so every page view is counted exactly once.
  let last = '';
  const view = () => {
    const key = `${history.state?.index ?? 0}:${location.pathname}`;
    if (key === last) return;
    last = key;
    trackPageview(location.pathname);
  };
  view();
  document.addEventListener('astro:page-load', view);
};
