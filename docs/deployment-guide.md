# Deployment Guide – Render (Development) & Railway (Production)

Complete production-ready deployment blueprint for the **Ezzance Perfume Fragrance** monorepo (`apps/storefront`, `apps/admin`, `apps/api`) and PostgreSQL databases.

---

## 1. Environment & Database Isolation Rules

| Environment | Hosting Platform | Database Provider | Purpose |
| --- | --- | --- | --- |
| **Local Development** | Developer A & B laptops | **Shared Neon PostgreSQL (`neondb`)** | Daily feature development (`pnpm dev`) |
| **Staging / Development Deploy** | **Render** (3 Web Services) | **Shared Neon PostgreSQL (`neondb`)** | Shared QA & client preview (`develop` branch) |
| **Production** | **Railway** (3 Services + Railway Postgres) | **Railway PostgreSQL** (100% Isolated) | Live customer traffic (`main` branch) |

> **Critical Rules:**
> 1. **Never** connect local machines or Render development services to the Railway production PostgreSQL database.
> 2. **Never** run `prisma migrate deploy` inside every application container's `start` script—run migrations **once** per release via a dedicated pre-deploy command on the API service.
> 3. **Never** activate live Razorpay or Stripe keys before merchant account approval and sandbox webhook verification.

---

## 2. Development Deployment on Render (`develop` Branch)

Create three Render Web Services connected to the `develop` branch of your GitHub repository:

### 2.1 NestJS Backend API (`ezzance-api-dev`)
- **Root Directory:** `.` *(monorepo root)*
- **Runtime:** `Node 22`
- **Build Command:**
  ```bash
  pnpm install --frozen-lockfile && pnpm db:generate && pnpm --filter @ezzance/types build && pnpm --filter @ezzance/api build
  ```
- **Pre-Deploy Command (Migrations):**
  ```bash
  pnpm db:migrate:deploy
  ```
- **Start Command:**
  ```bash
  pnpm --filter @ezzance/api start:prod
  ```
- **Health Check Path:** `/api/v1/health`
- **Environment Variables:**
  - `NODE_ENV=development`
  - `PORT=4000`
  - `DATABASE_URL=<Neon Pooled URL (-pooler)>`
  - `DIRECT_URL=<Neon Direct URL>`
  - `JWT_SECRET=<48-byte hex secret>`
  - `JWT_REFRESH_SECRET=<48-byte hex secret>`
  - `FRONTEND_URL=https://ezzance-storefront-dev.onrender.com`
  - `ADMIN_URL=https://ezzance-admin-dev.onrender.com`

### 2.2 Customer Storefront (`ezzance-storefront-dev`)
- **Root Directory:** `.`
- **Build Command:**
  ```bash
  pnpm install --frozen-lockfile && pnpm --filter @ezzance/storefront... build
  ```
- **Start Command:**
  ```bash
  pnpm --filter @ezzance/storefront start
  ```
- **Environment Variables:**
  - `NEXT_PUBLIC_API_URL=https://ezzance-api-dev.onrender.com/api/v1`

### 2.3 Admin Dashboard (`ezzance-admin-dev`)
- **Root Directory:** `.`
- **Build Command:**
  ```bash
  pnpm install --frozen-lockfile && pnpm --filter @ezzance/admin... build
  ```
- **Start Command:**
  ```bash
  pnpm --filter @ezzance/admin start
  ```
- **Environment Variables:**
  - `NEXT_PUBLIC_API_URL=https://ezzance-api-dev.onrender.com/api/v1`

---

## 3. Production Deployment on Railway (`main` Branch)

In Railway, create a new project **`ezzance-production`** containing **4 services**:

1. **Railway PostgreSQL Database (`postgres-prod`)**
   - Provision a dedicated Railway PostgreSQL instance.
   - Copy its `DATABASE_URL` into the `ezzance-api-prod` service variables as both `DATABASE_URL` and `DIRECT_URL`.
2. **Backend API (`ezzance-api-prod`)**
   - **Branch:** `main`
   - **Build Command:**
     ```bash
     pnpm install --frozen-lockfile && pnpm db:generate && pnpm --filter @ezzance/api... build
     ```
   - **Pre-Deploy Command:**
     ```bash
     pnpm db:migrate:deploy
     ```
   - **Start Command:**
     ```bash
     pnpm --filter @ezzance/api start:prod
     ```
   - **Healthcheck Path:** `/api/v1/health`
   - **Environment Variables:**
     - `NODE_ENV=production`
     - `PORT=4000`
     - `DATABASE_URL=${{Postgres.DATABASE_URL}}`
     - `DIRECT_URL=${{Postgres.DATABASE_URL}}`
     - `JWT_SECRET=<Production 64-byte random hex>`
     - `JWT_REFRESH_SECRET=<Production 64-byte random hex>`
     - `FRONTEND_URL=https://ezzance.com`
     - `ADMIN_URL=https://admin.ezzance.com`
     - `RAZORPAY_KEY_ID=<Live or Approved Key ID>`
     - `RAZORPAY_KEY_SECRET=<Live or Approved Secret>`
     - `RAZORPAY_WEBHOOK_SECRET=<Razorpay Webhook Secret>`
     - `STRIPE_SECRET_KEY=<Stripe Secret Key>`
     - `STRIPE_WEBHOOK_SECRET=<Stripe Webhook Secret>`
     - `CLOUDINARY_CLOUD_NAME=<Cloud Name>`
     - `CLOUDINARY_API_KEY=<API Key>`
     - `CLOUDINARY_API_SECRET=<API Secret>`
3. **Storefront (`ezzance-storefront-prod`)**
   - **Custom Domain:** `ezzance.com` / `www.ezzance.com` (SSL auto-provisioned by Railway)
   - **Build Command:** `pnpm install --frozen-lockfile && pnpm --filter @ezzance/storefront... build`
   - **Start Command:** `pnpm --filter @ezzance/storefront start`
   - **Environment Variables:** `NEXT_PUBLIC_API_URL=https://api.ezzance.com/api/v1`
4. **Admin (`ezzance-admin-prod`)**
   - **Custom Domain:** `admin.ezzance.com`
   - **Build Command:** `pnpm install --frozen-lockfile && pnpm --filter @ezzance/admin... build`
   - **Start Command:** `pnpm --filter @ezzance/admin start`
   - **Environment Variables:** `NEXT_PUBLIC_API_URL=https://api.ezzance.com/api/v1`

---

## 4. Webhook Configuration Checklist

1. **Razorpay Dashboard (India `INR`):**
   - Webhook URL: `https://api.ezzance.com/api/v1/payments/webhooks/razorpay`
   - Events: `payment.captured`, `payment.failed`
   - Secret: Match `RAZORPAY_WEBHOOK_SECRET` in API environment variables.
2. **Stripe Dashboard (International `AED`, `QAR`, `SAR`, `USD`, `GBP`):**
   - Webhook URL: `https://api.ezzance.com/api/v1/payments/webhooks/stripe`
   - Events: `payment_intent.succeeded`, `payment_intent.payment_failed`
   - Signing Secret: Match `STRIPE_WEBHOOK_SECRET` in API environment variables.
