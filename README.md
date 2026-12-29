# Linkvoices - Crypto Invoice Generator

<div align="center">

![Linkvoices](https://github.com/babakzy/linkvoices/blob/main/assets/images/linkvoice-logo-bg.png?raw=true)

**Crypto invoices with Supabase-backed auth and a database-driven blog**

[![Nuxt 4](https://img.shields.io/badge/Nuxt-4.x-00DC82?logo=nuxt.js)](https://nuxt.com)
[![Vue 3](https://img.shields.io/badge/Vue-3.x-4FC08D?logo=vue.js)](https://vuejs.org)
[![Supabase](https://img.shields.io/badge/Supabase-Database-3ECF8E?logo=supabase)](https://supabase.com)
[![TailwindCSS](https://img.shields.io/badge/TailwindCSS-4.x-38B2AC?logo=tailwind-css)](https://tailwindcss.com)

</div>

## Overview

Linkvoices lets you create and share crypto invoices (BTC, ETH, USDT, DAI), manage wallets, and publish blog posts stored in Postgres. Authentication and data use Supabase with Row Level Security.

## Features

- Multi-currency invoices with shareable public URLs (`invoice_uuid`)
- Wallet addresses on user profiles
- Blog stored in Supabase (`blog_posts`), optional seed from `content/*.md`
- Auth activity logging (`user_activity`) for backend/analysis use only
- Responsive UI with Tailwind CSS and shared Vue components; see [`docs/DESIGN_SYSTEM.md`](./docs/DESIGN_SYSTEM.md)

## Quick start

**Prerequisites:** Node.js 22+, pnpm 9.x, a Supabase project.

1. **Clone and install**

   ```bash
   git clone https://github.com/babakzy/linkvoices.git && cd linkvoices
   pnpm install
   ```

2. **Environment** — copy [`.env.example`](./.env.example) to `.env` and fill in your values:

   ```bash
   cp .env.example .env
   ```

   Required: `SUPABASE_URL`, `SUPABASE_KEY`, and `URL` (or `BASE_URL`). `nuxt.config` also accepts `NUXT_SITE_URL`; a trailing slash is optional (it is normalized).

3. **Database** — Supabase Dashboard → SQL Editor → run the full file  
   [`supabase/migrations/20240101000000_initial_schema.sql`](./supabase/migrations/20240101000000_initial_schema.sql).

4. **Blog seed (optional)** — `pnpm seed:blog`

5. **Dev server** — `pnpm dev` → [http://localhost:3000](http://localhost:3000)

**Troubleshooting:** Wrong credentials → check `.env` and restart dev server. Missing tables → re-run migration. Empty blog → run seed or insert rows in `blog_posts`.

## Documentation

| Doc | Contents |
|-----|----------|
| [CONTRIBUTING.md](./CONTRIBUTING.md) | Local setup, checks, branching, and pull requests |
| [docs/DEVELOPMENT.md](./docs/DEVELOPMENT.md) | Architecture, schema summary, tracking behavior |
| [docs/API_REFERENCE.md](./docs/API_REFERENCE.md) | Composables (`useBlog`, `useTracking`, user helpers) |
| [supabase/README.md](./supabase/README.md) | Supabase setup and schema notes |
| [docs/DESIGN_SYSTEM.md](./docs/DESIGN_SYSTEM.md) | Brand identity, tokens, layout, and UI components |
| [docs/IMAGE_STYLE_GUIDE.md](./docs/IMAGE_STYLE_GUIDE.md) | AI image direction and prompt templates |

## Project structure

```
linkvoices/
├── components/       # Vue components
├── composables/      # useBlog, useTracking, user.js
├── content/          # Legacy markdown (seed source)
├── pages/            # Routes (dashboard, blog, invoice, …)
├── plugins/          # e.g. auth-tracking.client.ts
├── scripts/          # seed-blog-posts.js
├── supabase/         # migrations + README
├── docs/             # Developer docs
└── nuxt.config.ts
```

## Tech stack

Nuxt 4, Vue 3, Tailwind CSS 4, Supabase Auth + Postgres, `marked`, jsPDF/html2canvas for PDF-related flows where used.

## Security & privacy

- RLS on all application tables.
- Invoice public access uses `invoice_uuid`; owners manage invoices when signed in.
- `user_activity` holds technical/metadata fields for auth events; treat as privileged data and query with the service role or Supabase dashboard as documented in the migration policies.

## Scripts

```bash
pnpm dev          # Dev server
pnpm build        # Production build
pnpm generate     # Static generation
pnpm preview      # Preview production build
pnpm typecheck    # Type-check the app
pnpm seed:blog    # Import content/*.md → blog_posts
```

## Deployment

Build with `pnpm build` (or `pnpm generate` for static). Set `SUPABASE_*` and `URL`/`BASE_URL` on the host (e.g. Vercel, Netlify, Cloudflare Pages).

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for setup, required checks (`pnpm typecheck` and `pnpm build`), and pull request guidelines. Issues and discussions welcome on GitHub.

## License

[MIT License](LICENSE).

<div align="center">

**[Website](https://linkvoices.com)** • **[Development docs](./docs/DEVELOPMENT.md)** • **[Issues](https://github.com/babakzy/linkvoices/issues)**

</div>
