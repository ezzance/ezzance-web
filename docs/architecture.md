# Architecture

## Overview

Modular monolith API + two independent Next.js apps in one pnpm/Turborepo monorepo.

```mermaid
flowchart LR
  SF[Storefront - Next.js] -->|REST /api/v1| API
  AD[Admin - Next.js] -->|REST /api/v1| API
  API[NestJS API] --> DB[(PostgreSQL)]
  API --> CLD[Cloudinary]
  API --> RZP[Razorpay]
  API --> STR[Stripe]
```

Frontends contain no business rules: prices, stock, country/currency/payment eligibility and totals
are always computed and validated by the API.

## Shared packages

| Package                                       | Responsibility                                                          |
| --------------------------------------------- | ----------------------------------------------------------------------- |
| `@ezzance/types`                              | API envelope + shared TS types                                          |
| `@ezzance/validators`                         | Zod schemas reused by forms (API re-validates with class-validator)     |
| `@ezzance/api-client`                         | Typed fetch wrapper, `credentials: 'include'` for HTTP-only cookie auth |
| `@ezzance/tailwind-config`                    | Design tokens (single source of truth for storefront + admin)           |
| `@ezzance/eslint-config`, `@ezzance/tsconfig` | Tooling presets                                                         |

Library packages compile to `dist/` (CommonJS) via `tsc`; Turborepo builds them before apps (`^build`).

## API (apps/api)

- Global prefix `/api/v1`, Swagger at `/api/docs` (disabled in production).
- Global `ValidationPipe` (whitelist, 422 `VALIDATION_ERROR`), `AllExceptionsFilter`
  (standard error envelope, no stack traces to clients), `ResponseInterceptor` (success envelope),
  Helmet, CORS allowlist (`FRONTEND_URL`, `ADMIN_URL`), global rate limiting (`@nestjs/throttler`).
- Env validated with Zod at boot (`src/config/env.ts`); production requires DB + JWT secrets.
- `PrismaService` uses the pooled Neon URL via `@prisma/adapter-pg`; connection is lazy.
- Planned modules (Phase 3+): Auth, Users, Customers, Products, Categories, ProductVariants, Countries,
  Currencies, Pricing, Inventory, Cart, Checkout, Orders, Payments, Shipments, Analytics, Cms,
  Notifications, Settings, AuditLogs. Payments stay isolated from Orders behind a provider abstraction.

## Prisma / Neon

- Prisma 7: connection URLs live in `prisma.config.ts`, not in `schema.prisma`.
- CLI (migrate/studio) → `DIRECT_URL`; runtime → pooled `DATABASE_URL` through the driver adapter.
- Client is generated to `apps/api/src/generated/prisma` (git-ignored; `pnpm db:generate`).

## Design system

Mobile-first Tailwind v4 tokens in `packages/tailwind-config/theme.css`; semantic shadcn-style variables
(`--background`, `--primary`, …) with a dark (storefront) and light (admin) theme. Fonts bundled with
`@fontsource-variable` (no build-time network dependency).

## Decisions & assumptions needing client approval

| #   | Item                                                                                              | Status                    |
| --- | ------------------------------------------------------------------------------------------------- | ------------------------- |
| 1   | `ink-900/950` (#2B190A/#1A0E05) are derived darker shades of the supplied brown for dark surfaces | Approve                   |
| 2   | Concept mockup uses a gold accent; implementation uses supplied palette (#B67C42) instead         | Approve                   |
| 3   | Launch countries, currencies and per-country payment eligibility                                  | Client to supply          |
| 4   | Shipping/tax rules, free-shipping thresholds, COD support                                         | Not in proposal – confirm |
| 5   | Email/SMS provider for order notifications                                                        | Not in proposal – confirm |
| 6   | Product photography, copy and logo assets                                                         | Client to supply          |
| 7   | Proposal says "automatic country detection": implemented as a suggestion only, always changeable  | Confirm                   |
| 8   | Repo root is the monorepo (`ezzance-perfumes`), not a nested `ezzance-ecommerce/` folder          | Confirm naming            |

## Dependency notes

- TypeScript pinned to 5.9.x and ESLint to 9.x: typescript-eslint and eslint-config-next do not yet
  support TS 7 / ESLint 10.
- Prisma 7.10 stable used (8.0 is a release candidate).
