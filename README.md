# Ezzance Perfume Fragrance – E-Commerce Platform

Premium, multi-country perfume e-commerce platform (storefront + admin + API) built as a
pnpm/Turborepo monorepo. Functional reference: _Ekodrix Ezzance Perfume Proposal_ (`docs/`).

> **Status: Phase 1 complete** – monorepo, tooling and three runnable applications.
> Database models, business modules and payments arrive in Phases 2–7.

## Stack

| Layer              | Technology                                                                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Storefront / Admin | Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui conventions, Lucide, Sonner, TanStack Query, React Hook Form, Zod |
| API                | NestJS 12, Prisma 7 (`@prisma/adapter-pg`), PostgreSQL, class-validator, Swagger                                                            |
| Tooling            | pnpm 10, Turborepo, ESLint 9 (flat), Prettier, Jest, Supertest, Playwright (Phase 7)                                                        |
| Services           | Neon (dev DB), Railway (prod), Render (dev deploy), Cloudinary, Razorpay, Stripe                                                            |

## Repository layout

```
apps/
  storefront/   Next.js customer site            http://localhost:3000
  admin/        Next.js admin dashboard           http://localhost:3001
  api/          NestJS REST API (/api/v1)         http://localhost:4000
packages/
  types/            shared API envelope types
  validators/       shared Zod schemas
  api-client/       typed fetch client (cookie auth)
  tailwind-config/  shared design tokens (palette, fonts, radius, shadows)
  eslint-config/    shared flat ESLint configs (base / next / nest)
  tsconfig/         shared tsconfig presets
prisma/             schema.prisma, migrations/, seed.ts (+ prisma.config.ts at root)
docs/               architecture, database, API, development & deployment guides
```

## Quick start (new developer)

Prerequisites: Node.js ≥ 22, pnpm ≥ 10 (`corepack enable`), Git.

```bash
git clone <repo-url> ezzance-ecommerce && cd ezzance-ecommerce
pnpm install

# 1. Environment (never commit these files)
cp .env.example .env                                   # API + Prisma CLI (root)
cp apps/storefront/.env.example apps/storefront/.env.local
cp apps/admin/.env.example apps/admin/.env.local
# Fill DATABASE_URL / DIRECT_URL (Neon dev) and JWT secrets in .env

# 2. Prisma client
pnpm db:generate

# 3. Run everything
pnpm dev
```

Run a single app: `pnpm dev:storefront`, `pnpm dev:admin`, `pnpm dev:api`.

Swagger: <http://localhost:4000/api/docs> · Health: <http://localhost:4000/api/v1/health>

## Scripts

| Command                                      | Purpose                                                  |
| -------------------------------------------- | -------------------------------------------------------- |
| `pnpm dev`                                   | Run all apps (shared packages build first)               |
| `pnpm build`                                 | Production build of everything                           |
| `pnpm lint` / `pnpm typecheck` / `pnpm test` | Quality gates (run before every PR)                      |
| `pnpm format`                                | Prettier                                                 |
| `pnpm db:generate`                           | Generate Prisma client                                   |
| `pnpm db:migrate:dev`                        | Create/apply a dev migration (**coordinate first**)      |
| `pnpm db:migrate:deploy`                     | Apply committed migrations (CI/CD – run once per deploy) |
| `pnpm db:seed`                               | Seed data                                                |

## Shared Neon development database – rules

1. Both developers use the **same** `DATABASE_URL`/`DIRECT_URL` (Neon dev project).
2. `DATABASE_URL` = **pooled** host (`-pooler`) for runtime. `DIRECT_URL` = **direct** host, used only by Prisma migrations.
3. Always commit `prisma/migrations/*` together with `schema.prisma`.
4. Announce schema changes before running `migrate dev`; pull `develop` first.
5. **Never** run `prisma migrate reset` or `db push --force-reset` on the shared DB.
6. **Never** use Railway/production credentials locally.
7. Migrations are applied by one deploy step (`pnpm db:migrate:deploy`), never on app startup.

## Git workflow

- `main` → production (protected, PR only, tagged releases)
- `develop` → shared development (deployed to Render, PR only)
- `feature/<short-task-name>` → individual work, branched from `develop`

Rules: pull requests required; `pnpm lint && pnpm typecheck` must pass before merge; run `pnpm test`
before production releases; commit Prisma migrations with schema changes; use meaningful
(Conventional Commit style) messages, e.g. `feat(products): add variant pricing`.

## Design system

Brand palette (from client): `#4F2C10`, `#B67C42`, `#F1D7BA`, `#F7EEE4`, `#F7F2ED`; headings
Playfair Display, body Inter. Tokens live in `packages/tailwind-config/theme.css`. The storefront
follows the "Signature Atelier" concept (dark, cinematic, mobile-first); admin uses the light variant.

## Documentation

See [`docs/`](docs): [architecture](docs/architecture.md), [database design](docs/database-design.md),
[API](docs/api-documentation.md), [development guide](docs/development-guide.md),
[deployment guide](docs/deployment-guide.md).
