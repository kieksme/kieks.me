import type { AstroIntegration } from 'astro';
import { evaluateSwetrixEnv } from '../utils/swetrix';

/** Injects the tracking entry into every page, but when both PUBLIC_SWETRIX_* values are set at build time, or in builds with none set (production defaults). */
export const swetrixIntegration = (env: Record<string, string | undefined>): AstroIntegration => ({
  name: 'swetrix-tracking',
  hooks: {
    'astro:config:setup': ({ injectScript, logger, command }) => {
      const result = evaluateSwetrixEnv(env, command === 'build');
      if (result.status === 'partial') {
        logger.warn(
          `Incomplete Swetrix configuration, missing ${result.missing.join(', ')}. No tracking will be shipped.`
        );
        return;
      }
      if (result.status === 'none') {
        logger.info('PUBLIC_SWETRIX_* not set, no tracking will be shipped.');
        return;
      }
      injectScript('page', "import { startTracking } from '~/scripts/tracking'; startTracking();");
    },
  },
});
