# Contributing to Linkvoices

Thanks for helping improve Linkvoices. This guide covers local setup, checks to run before a pull request, and how we land changes.

## Prerequisites

- [Node.js](https://nodejs.org/) 22 or newer (`package.json` `engines.node` is `>=22`; `.nvmrc` pins `22`)
- [pnpm](https://pnpm.io/) 9.x (`packageManager` is `pnpm@9.15.1`)
- A [Supabase](https://supabase.com/) project for local development

Enable Corepack if `pnpm` is missing:

```bash
corepack enable
corepack prepare pnpm@9.15.1 --activate
```

## Local setup

1. Fork the repository and clone your fork.

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Copy the example env file and fill in your Supabase credentials:

   ```bash
   cp .env.example .env
   ```

   Required values:

   - `SUPABASE_URL` — project URL
   - `SUPABASE_KEY` — anon / publishable key
   - `URL` or `BASE_URL` — public app URL (`http://localhost:3000` locally)

   See [`.env.example`](./.env.example) and [`nuxt.config.ts`](./nuxt.config.ts). Never commit `.env`.

4. Apply the database schema. In the Supabase Dashboard, open **SQL Editor** and run the full contents of [`supabase/migrations/20240101000000_initial_schema.sql`](./supabase/migrations/20240101000000_initial_schema.sql).

   Apply any later files in `supabase/migrations/` in timestamp order. Setup notes live in [`supabase/README.md`](./supabase/README.md).

5. Optional: seed blog posts from `content/*.md`:

   ```bash
   pnpm seed:blog
   ```

6. Start the dev server:

   ```bash
   pnpm dev
   ```

   The app runs at [http://localhost:3000](http://localhost:3000).

## Before you open a pull request

Run both checks and fix any failures:

```bash
pnpm typecheck
pnpm build
```

Keep the change focused. Update docs when behavior, setup, or public APIs change.

## Branching and pull requests

1. Create a branch from the latest `main`:

   ```bash
   git checkout main
   git pull
   git checkout -b docs/short-description
   ```

   Use a short prefix that matches the work: `feat/`, `fix/`, `docs/`, or `chore/`.

2. Commit with a clear message that explains why the change exists.

3. Push the branch to your fork and open a pull request against `babakzy/linkvoices` `main`.

4. In the PR description, summarize the change, link the related issue, and note how you verified it.

5. Do not commit secrets, `.env` files, or generated build output.

Issues and discussion are welcome on [GitHub Issues](https://github.com/babakzy/linkvoices/issues). For architecture and schema notes, see [`docs/DEVELOPMENT.md`](./docs/DEVELOPMENT.md).
