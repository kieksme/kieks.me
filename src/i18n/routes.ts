import type { Locale } from '../utils/locale';

/**
 * Statische Seiten, die es in beiden Sprachen gibt (unabhängig vom CMS).
 * Deutsch ist die Default-Sprache und liegt im Root, Englisch unter `/en`.
 * Inhalte aus dem CMS (Blog, Trainings, Kurse, …) werden in `utils/localization.ts` gepaart.
 */
export const STATIC_ROUTES = [
  { de: '/', en: '/en' },
  { de: '/agent-hub', en: '/en/agent-hub' },
  { de: '/csp', en: '/en/csp' },
  { de: '/chronotexa', en: '/en/chronotexa' },
  { de: '/parzellenlotse', en: '/en/parzellenlotse' },
  { de: '/kontakt', en: '/en/contact' },
  { de: '/kontakt-erfolgreich', en: '/en/contact-success' },
  { de: '/leistungen/ki-mcp', en: '/en/services/ai-mcp' },
  { de: '/leistungen/cloud-devops', en: '/en/services/cloud-devops' },
  { de: '/leistungen/entwicklung', en: '/en/services/development' },
  { de: '/leistungen/beratung', en: '/en/services/consulting' },
  { de: '/projekte/mcp-server', en: '/en/projects/mcp-servers' },
  { de: '/datenschutz', en: '/en/privacy' },
  { de: '/impressum', en: '/en/legal-notice' },
] as const;

const clean = (path: string) => (path.length > 1 ? path.replace(/\/+$/, '') : path) || '/';

/** Alle englischen Pfade der statischen Seiten (der CMS-Catch-all darf sie nicht noch einmal erzeugen). */
export const STATIC_EN_PATHS: readonly string[] = STATIC_ROUTES.map((route) => route.en);

/** DE-Pfad → Pfad in der Zielsprache. Unbekannte Pfade bleiben unverändert (z. B. externe Links, Anker). */
export function localePath(locale: Locale, dePath: string): string {
  if (locale === 'de') return dePath;
  const [path, rest = ''] = dePath.split(/(?=[?#])/);
  const match = STATIC_ROUTES.find((route) => route.de === clean(path));
  if (match) return match.en + rest;
  // Gemeinsame Präfixe der CMS-Seiten (Blog, Trainings, Kurse)
  if (/^\/(blog|trainings)(\/|$)/.test(path)) return '/en' + dePath;
  if (/^\/kurse(\/|$)/.test(path)) return dePath.replace('/kurse', '/en/courses');
  return dePath;
}

/** Gegenstück einer statischen Seite in der anderen Sprache, sonst `undefined`. */
export function staticAlternates(path: string): Array<{ locale: Locale; path: string }> | undefined {
  const current = clean(path);
  const match = STATIC_ROUTES.find((route) => route.de === current || route.en === current);
  return match
    ? [
        { locale: 'de', path: match.de },
        { locale: 'en', path: match.en },
      ]
    : undefined;
}
