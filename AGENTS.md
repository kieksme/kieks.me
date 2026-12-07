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

- Self-hosted Swetrix, enabled by `PUBLIC_SWETRIX_PROJECT_ID` and `PUBLIC_SWETRIX_API_URL` (build time, see `.env.example`). Without both values the build injects no tracking script and nothing is loaded (an Astro integration, `src/integrations/swetrix.ts`, adds the entry only when both are set).
- Both variables must be set in Netlify as build variables for the Production context. If only one is set, the build logs a warning naming the missing variable and ships no tracking (the build still succeeds).
- Pageviews on every `astro:page-load`; custom events `CONTACT_CLICK`, `MAIL_CLICK`, `CONTACT_FORM_SUBMIT`, `CTA_CLICK`, `WORKSHOP_CLICK`, `WORKSHOP_FORM_SUBMIT`, `SERVICE_CTA_CLICK` via delegated listeners (`src/utils/swetrix.ts`); `SERVICE_STORY_VIEW` via `IntersectionObserver`.
- Mark a main CTA with `data-swetrix-cta` (also on `Button`) to send `CTA_CLICK`. Mark only main CTAs, not footer links or form submits.
- A service story button carries `data-swetrix-service="<slug>"` (metadata `service`) and sends `SERVICE_CTA_CLICK`, deliberately not `CTA_CLICK`. `SERVICE_STORY_VIEW` fires once per page view when `[data-swetrix-story]` shows at least 50 % of the section (or of the viewport, if the section is taller).

## Site search

Pagefind builds the search index in `pnpm run build` (after `astro build`, into `dist/pagefind`). `<main>` in `PageLayout.astro` carries `data-pagefind-body`; header and footer are not indexed. Search is unavailable in `astro dev` (no `/pagefind`); try it with `pnpm run build && pnpm exec astro preview`.
