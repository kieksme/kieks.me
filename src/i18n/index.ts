export type { Locale } from '../utils/locale';
export { localeFromPath } from '../utils/locale';
export { STATIC_ROUTES, STATIC_EN_PATHS, localePath, staticAlternates } from './routes';
export { t } from './ui';
import type { Locale } from '../utils/locale';
import { localeFromPath } from '../utils/locale';

/** Sprache der aktuell gerendert Seite, abgeleitet aus `Astro.url`. */
export const localeFromUrl = (url: URL): Locale => localeFromPath(url.pathname);

/** Wählt den Text der passenden Sprache. */
export const pick = <T>(locale: Locale, de: T, en: T): T => (locale === 'en' ? en : de);

import { BOOKING_URL } from '../config/site';
import { localePath } from './routes';

/** Ziel der „Erstgespräch buchen“-Buttons: externer Buchungslink oder die Kontaktseite der Sprache. */
export const bookingHref = (locale: Locale): string =>
  BOOKING_URL === '/kontakt' ? localePath(locale, '/kontakt') : BOOKING_URL;
