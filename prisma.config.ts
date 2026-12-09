import 'dotenv/config';
import { defineConfig } from 'prisma/config';

/**
 * Prisma CLI configuration (Prisma 7).
 *
 * - The CLI (migrate, db push, studio) uses DIRECT_URL: Neon's non-pooled connection,
 *   which is required for migrations (advisory locks do not work through PgBouncer).
 * - The runtime API client uses the POOLED DATABASE_URL via @prisma/adapter-pg
 *   (see apps/api/src/prisma/prisma.service.ts).
 */
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: {
    path: 'prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
  datasource: {
    url: process.env.DIRECT_URL ?? process.env.DATABASE_URL ?? '',
  },
});
