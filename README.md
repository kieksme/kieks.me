# kieks.me

[![Netlify Status](https://api.netlify.com/api/v1/badges/bf38a241-46fb-42ad-8911-0a091de02a22/deploy-status)](https://app.netlify.com/projects/kieksme/deploys)

Company website of **kieks.me GbR** (Leipzig): software, AI/MCP, cloud & DevOps, consulting.

Built with [Astro](https://astro.build/) 5, hosted on Netlify.

## Develop

```bash
pnpm install
pnpm run dev
```

## Check & build

```bash
pnpm run check
pnpm run build
```

Brand assets and guidelines: [kieks.me.brand](https://github.com/kieksme/kieks.me.brand) / [brand.kieks.me](https://brand.kieks.me/).

## Homelab CI runners

General CI jobs run in the `homelab-public` organization runner group. Public repositories never use `homelab-private`. Existing private deployment boundaries are preserved. A matching online runner must be available; otherwise jobs queue. Publishing jobs with provider-specific runner requirements are reviewed separately.
