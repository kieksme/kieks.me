import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { STATIC_ROUTES, localePath, staticAlternates } from '../../../src/i18n/routes';
import { t } from '../../../src/i18n/ui';
import { resolveSiteContent } from '../../../src/utils/site-content';
import { fallbackAiTeamEn, fallbackMcpServersEn, fallbackServicesEn } from '../../../src/content-model/fallback.en';
import { fallbackAiTeam, fallbackMcpServers, fallbackServices } from '../../../src/content-model/fallback';
import { footerDataEn, headerDataEn } from '../../../src/navigation.en';
import { footerData, headerData } from '../../../src/navigation';

const root = new URL('../../../src/pages/', import.meta.url);
const pageFile = (path: string) => {
  const base = path === '/' ? 'index' : path.replace(/^\//, '');
  return ['.astro', '.md', '/index.astro'].some((ext) => existsSync(new URL(base + ext, root)));
};

describe('statische Routen in beiden Sprachen', () => {
  it.each(STATIC_ROUTES.map((route) => [route.de, route.en]))('%s hat die Seite %s als Gegenstück', (de, en) => {
    expect(pageFile(de), `Seite für ${de}`).toBe(true);
    expect(pageFile(en), `Seite für ${en}`).toBe(true);
  });

  it('übersetzt Pfade und lässt Unbekanntes unverändert', () => {
    expect(localePath('de', '/kontakt')).toBe('/kontakt');
    expect(localePath('en', '/kontakt')).toBe('/en/contact');
    expect(localePath('en', '/leistungen/beratung#x')).toBe('/en/services/consulting#x');
    expect(localePath('en', '/blog')).toBe('/en/blog');
    expect(localePath('en', '/kurse')).toBe('/en/courses');
    expect(localePath('en', 'https://github.com/kieksme')).toBe('https://github.com/kieksme');
  });

  it('liefert beide Sprachvarianten unabhängig vom CMS', () => {
    expect(staticAlternates('/en/contact')).toEqual([
      { locale: 'de', path: '/kontakt' },
      { locale: 'en', path: '/en/contact' },
    ]);
    expect(staticAlternates('/kontakt/')?.[1].path).toBe('/en/contact');
    expect(staticAlternates('/blog/irgendein-beitrag')).toBeUndefined();
  });

  it('hat in jeder Sprache dieselben UI-Schlüssel', () => {
    expect(Object.keys(t('en')).sort()).toEqual(Object.keys(t('de')).sort());
  });
});

describe('englische Fallback-Inhalte', () => {
  it('spiegeln die deutschen Inhalte in Struktur und Reihenfolge', () => {
    const shape = <T extends { name?: string; title?: string; slug?: string }>(items: T[]) => items.length;
    expect(shape(fallbackServicesEn)).toBe(shape(fallbackServices));
    expect(fallbackMcpServersEn.map((server) => server.url)).toEqual(fallbackMcpServers.map((server) => server.url));
    expect(fallbackMcpServersEn.map((server) => server.install?.packages)).toEqual(
      fallbackMcpServers.map((server) => server.install?.packages)
    );
    expect(fallbackAiTeamEn.map((entry) => entry.accent)).toEqual(fallbackAiTeam.map((entry) => entry.accent));
  });

  it('verlinken nur auf englische Seiten', () => {
    const internal = [
      ...headerDataEn.links.flatMap((link): { href?: string }[] => ('links' in link ? (link.links ?? []) : [link])),
      ...footerDataEn.links.flatMap((column) => column.links),
      ...footerDataEn.secondaryLinks,
      ...fallbackServicesEn,
    ]
      .map((link) => link.href ?? '')
      .filter((href) => href.startsWith('/'));
    expect(internal.length).toBeGreaterThan(10);
    expect(internal.filter((href) => !href.startsWith('/en/'))).toEqual([]);
    expect(headerDataEn.links).toHaveLength(headerData.links.length);
    expect(footerDataEn.links).toHaveLength(footerData.links.length);
  });

  it('resolveSiteContent liefert die Sprache, die angefragt wurde', () => {
    expect(resolveSiteContent(undefined, undefined, 'en').services[0].title).toBe('Agent Hub, AI & MCP');
    expect(resolveSiteContent().services[0].title).toBe('Agent-Hub, KI & MCP');
    expect(resolveSiteContent(undefined, undefined, 'en').header).toEqual(headerDataEn.links);
  });
});
