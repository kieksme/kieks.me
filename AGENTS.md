# AGENTS.md

## Setup

- Fresh checkout: `pnpm install --frozen-lockfile`, then `cp .env.example .env` if env values are needed.
- Dev server on a given port: `pnpm exec astro dev --port <port>`.

## Validation

Same as `factory/checks.sh`: `pnpm run check` (astro check, eslint, prettier), `pnpm exec vitest run`, `pnpm run build`.

## Software factory

`/factory run` builds every open GitHub issue labeled `factory` through
intake → spec → build → gate → review → approve, one PR per issue. State is in
`factory/jobs/` (gitignored); `factory/bin/job` is its only writer. Checks:
`factory/checks.sh`. Dashboard: `pnpm run factory:dashboard`, then
open http://localhost:8000/dashboard.html.

Each job works in its own git worktree, a full checkout of the repo at
`.worktrees/<job-id>` (gitignored). A tool run from the repo root that doesn't
read `.gitignore` sees those copies too; exclude `.worktrees/` in its config.

## Swetrix tracking

- Self-hosted Swetrix. Production builds (`astro build`) default to project ID `WLyuZFcf4lw1` and API URL `https://analytics-api.kieks.me/log` (constants in `src/utils/swetrix.ts`) when neither `PUBLIC_SWETRIX_PROJECT_ID` nor `PUBLIC_SWETRIX_API_URL` is set. Setting both is an optional override (build time, see `.env.example`); no Netlify variables are needed.
- Dev and tests without both variables ship no tracking and load nothing. Setting only one variable is a partial config: the build warns and ships no tracking (defaults are not mixed in). An Astro integration, `src/integrations/swetrix.ts`, adds the entry only when the config is complete (defaults apply for `command === 'build'`).
- `Layout.astro` renders a `<noscript>` tracking pixel (`<apiUrl>/noscript?pid=<projectId>`) whenever tracking is active, so visitors without JavaScript are counted.
- Pageviews on every `astro:page-load`; custom events `CONTACT_CLICK`, `MAIL_CLICK`, `CONTACT_FORM_SUBMIT`, `CTA_CLICK`, `WORKSHOP_CLICK`, `WORKSHOP_FORM_SUBMIT`, `SERVICE_CTA_CLICK` via delegated listeners (`src/utils/swetrix.ts`); `SERVICE_STORY_VIEW` via `IntersectionObserver`.
- Mark a main CTA with `data-swetrix-cta` (also on `Button`) to send `CTA_CLICK`. Mark only main CTAs, not footer links or form submits.
- A service story button carries `data-swetrix-service="<slug>"` (metadata `service`) and sends `SERVICE_CTA_CLICK`, deliberately not `CTA_CLICK`. `SERVICE_STORY_VIEW` fires once per page view when `[data-swetrix-story]` shows at least 50 % of the section (or of the viewport, if the section is taller).

## Site search

Pagefind builds the search index in `pnpm run build` (after `astro build`, into `dist/pagefind`). `<main>` in `PageLayout.astro` carries `data-pagefind-body`; header and footer are not indexed. Search is unavailable in `astro dev` (no `/pagefind`); try it with `pnpm run build && pnpm exec astro preview`.

## Neue Inhaltsseiten

Bei jeder neuen Inhaltsseite oder Seitenroute für kieks.me den Skill
[`new-page-og-tests`](.agents/skills/new-page-og-tests/SKILL.md) anwenden. Das
seitenspezifische Open-Graph-PNG und die automatisierten Seitentests gehören zur
Umsetzung der Seite.
