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
`factory/checks.sh`. Dashboard: `cd factory && python3 -m http.server`, then
open http://localhost:8000/dashboard.html.

Each job works in its own git worktree, a full checkout of the repo at
`.worktrees/<job-id>` (gitignored). A tool run from the repo root that doesn't
read `.gitignore` sees those copies too; exclude `.worktrees/` in its config.

## Site search

Pagefind builds the search index in `pnpm run build` (after `astro build`, into `dist/pagefind`). `<main>` in `PageLayout.astro` carries `data-pagefind-body`; header and footer are not indexed. Search is unavailable in `astro dev` (no `/pagefind`); try it with `pnpm run build && pnpm exec astro preview`.
