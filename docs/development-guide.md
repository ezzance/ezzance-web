# Local Development – How to Open & Run the Project

Quick, practical guide on **which folder to open**, **which commands to run**, **what is already auto-setup**, and **whether you need a database right now**.

---

## 1. What is Already Auto-Setup vs. What You Need to Run

| Item | Status | Do you need to do anything right now? |
| --- | --- | --- |
| **All packages & `node_modules`** | **Already installed** | No — already done on your machine |
| **Prisma TypeScript Client** | **Already generated** | No — already generated in `apps/api/src/generated/prisma` |
| **Shared packages (`types`, `validators`, `api-client`)** | **Already built** | No — `pnpm dev` also rebuilds them automatically |
| **Database (Neon PostgreSQL)** | **Optional for Phase 1** | **No DB needed right now.** All 3 apps run without a database. You only need Neon DB when we start **Phase 2** (database tables & migrations). |

---

## 2. Which Folder Path to Open in VS Code / Cursor

Always open the **root monorepo folder** in your editor and terminal:

```text
d:\work-space\ekodrix\client\ezzance-perfumes
```

> Do **not** open `apps/storefront` or `apps/api` as separate VS Code windows—run all commands from the root folder `d:\work-space\ekodrix\client\ezzance-perfumes`.

---

## 3. How to Run the Project Right Now (1 Command)

1. Open your terminal in:
   ```text
   d:\work-space\ekodrix\client\ezzance-perfumes
   ```
2. Run:
   ```bash
   pnpm dev
   ```
3. That single command automatically starts **all 3 applications** at the same time:
   - **Customer Storefront Website:** <http://localhost:3000>
   - **Admin Dashboard:** <http://localhost:3001>
   - **Backend NestJS API:** <http://localhost:4000/api/v1/health>
   - **Backend Swagger Docs:** <http://localhost:4000/api/docs>

---

## 4. How to Run Only One App at a Time (Optional)

If you don't want to run all 3 apps together, stay in the root folder (`d:\work-space\ekodrix\client\ezzance-perfumes`) and run whichever one you want:

| What you want to run | Command to run in root folder | URL to open in browser |
| --- | --- | --- |
| **Only Storefront (Customer UI)** | `pnpm dev:storefront` | <http://localhost:3000> |
| **Only Admin Dashboard** | `pnpm dev:admin` | <http://localhost:3001> |
| **Only Backend API** | `pnpm dev:api` | <http://localhost:4000/api/docs> |

---

## 5. Which File Paths to Edit When Coding

When you want to check or edit pages, here are the exact file paths:

| App / Feature | File Path to Open |
| --- | --- |
| **Storefront Homepage UI** | `apps/storefront/src/app/page.tsx` |
| **Storefront Root Layout & Fonts** | `apps/storefront/src/app/layout.tsx` |
| **Admin Dashboard Main UI** | `apps/admin/src/app/page.tsx` |
| **Admin Root Layout** | `apps/admin/src/app/layout.tsx` |
| **Shared Color Palette & Brand Theme** | `packages/tailwind-config/theme.css` |
| **Backend API Entry & Swagger Setup** | `apps/api/src/main.ts` |
| **Backend Root Module** | `apps/api/src/app.module.ts` |
| **Database Schema (Phase 2)** | `prisma/schema.prisma` |

---

## 6. Is a Database Needed Right Now?

- **For Phase 1 (Current):** **NO.**
  - You can run `pnpm dev` immediately without creating a database or editing `.env`.
  - The storefront (`localhost:3000`), admin (`localhost:3001`), and API (`localhost:4000/api/v1/health`) all work out of the box.
- **For Phase 2 (Next Step – Database Schema & Seed):** **YES.**
  - Before we run database migrations in Phase 2, you will create one free **Neon PostgreSQL** project, paste its link into `.env`, and run:
    1. `pnpm db:migrate:dev` (creates the tables in Neon)
    2. `pnpm db:seed` (inserts initial countries, currencies, admin role, and sample perfumes)

---

## 7. If Developer 2 Clones This Repo on Another PC

When your second developer pulls the project on a fresh laptop, they only run **3 commands** in the root folder:

```bash
pnpm install
pnpm db:generate
pnpm dev
```

---

## 8. Useful Commands Cheat Sheet (Run from Root Folder)

| Command | What it does |
| --- | --- |
| `pnpm dev` | Starts Storefront (`3000`) + Admin (`3001`) + API (`4000`) |
| `pnpm build` | Builds all packages and apps to verify production readiness |
| `pnpm lint` | Checks code for ESLint errors |
| `pnpm typecheck` | Checks TypeScript types across the whole monorepo |
| `pnpm test` | Runs backend Jest tests |
| `pnpm db:studio` | Opens visual database table viewer in browser *(after DB is connected in Phase 2)* |
