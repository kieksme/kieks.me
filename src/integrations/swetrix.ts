import type { AstroIntegration } from 'astro';
import { getSwetrixConfig } from '../utils/swetrix';

/** Injects the tracking entry into every page, but only when both PUBLIC_SWETRIX_* values are set at build time. */
export const swetrixIntegration = (env: Record<string, string | undefined>): AstroIntegration => ({
  name: 'swetrix-tracking',
  hooks: {
    'astro:config:setup': ({ injectScript }) => {
      if (!getSwetrixConfig(env)) return;
      injectScript('page', "import { startTracking } from '~/scripts/tracking'; startTracking();");
    },
  },
});
