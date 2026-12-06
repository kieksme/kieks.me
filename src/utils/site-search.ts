/** Reine Hilfsfunktionen für die Seitensuche (siehe SiteSearch.astro). */

export const MAX_RESULTS = 8;
export const DEBOUNCE_MS = 150;

const escapeMap: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(text: string): string {
  return text.replace(/[&<>"']/g, (c) => escapeMap[c]);
}

/** Erlaubt nur `<mark>` aus dem Pagefind-Excerpt, alles andere wird escaped. */
export function sanitizeExcerpt(html: string): string {
  return html
    .split(/(<\/?mark>)/g)
    .map((part, i) => (i % 2 === 1 ? part : escapeHtml(part)))
    .join('');
}

/** Pagefind liefert `/seite/`; die Seite läuft mit trailingSlash 'never'. */
export function normalizeUrl(url: string): string {
  return url.length > 1 ? url.replace(/\/+$/, '') || '/' : url;
}

/** Nächster aktiver Index mit Umbruch; -1 = noch keiner aktiv. */
export function nextIndex(current: number, delta: 1 | -1, count: number): number {
  if (count <= 0) return -1;
  if (current < 0) return delta === 1 ? 0 : count - 1;
  return (current + delta + count) % count;
}
