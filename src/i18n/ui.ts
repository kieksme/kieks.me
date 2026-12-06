import type { Locale } from '../utils/locale';

/**
 * Wiederverwendete UI-Texte (Buttons, Labels, aria-Labels) in beiden Sprachen.
 * Seiten-spezifische Texte liegen in der jeweiligen Seite bzw. in `src/i18n/pages/`.
 */
const ui = {
  de: {
    bookCall: 'Erstgespräch buchen',
    emailInstead: 'Lieber per E-Mail:',
    bookingPlaceholder: 'Buchungslink fürs 30-Minuten-Erstgespräch (Tool noch offen).',
    placeholderLabel: '⟦PLATZHALTER⟧',
    service: 'Leistung',
    aiAssistant: 'KI-Assistent',
    ourStance: 'unsere haltung',
    marquee: 'einfach statt kompliziert  ·  bewährt statt modisch  ·  offen statt abhängig',
    roleFallback: 'Rolle und 1–2 Sätze, selbst formuliert',
    openSource: 'open source!',
    privacy: 'Datenschutzerklärung',
    legalNotice: 'Impressum',
    contact: 'Kontakt',
    menu: 'menü',
    search: {
      open: 'Suche öffnen',
      shortcut: 'Strg K / ⌘K',
      dialog: 'Seitensuche',
      label: 'Suche',
      close: 'Suche schließen',
      hint: 'Suchbegriff eingeben, um die Seite zu durchsuchen.',
      // {q} wird zur Laufzeit durch die Suchanfrage (als Text) ersetzt
      empty: 'Keine Treffer für „{q}“',
      loading: 'Suche läuft …',
      unavailable: 'Suche ist in dieser Umgebung nicht verfügbar.',
    },
  },
  en: {
    bookCall: 'Book an intro call',
    emailInstead: 'Prefer email:',
    bookingPlaceholder: 'Booking link for the 30-minute intro call (tool still open).',
    placeholderLabel: '⟦PLACEHOLDER⟧',
    service: 'Service',
    aiAssistant: 'AI assistant',
    ourStance: 'our stance',
    marquee: 'simple over complicated  ·  proven over trendy  ·  open over locked-in',
    roleFallback: 'Role and 1–2 sentences, self-written',
    openSource: 'open source!',
    privacy: 'Privacy policy',
    legalNotice: 'Legal notice',
    contact: 'Contact',
    menu: 'menu',
    search: {
      open: 'Open search',
      shortcut: 'Ctrl K / ⌘K',
      dialog: 'Site search',
      label: 'Search',
      close: 'Close search',
      hint: 'Type to search the site.',
      // {q} is replaced at runtime by the query (as text)
      empty: 'No results for “{q}”',
      loading: 'Searching…',
      unavailable: 'Search is not available in this environment.',
    },
  },
} as const;

export type UiStrings = (typeof ui)[Locale];
export const t = (locale: Locale): UiStrings => ui[locale];
