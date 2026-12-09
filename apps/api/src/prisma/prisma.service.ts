import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import type { Env } from '../config/env.js';

/**
 * Prisma client using the POOLED Neon connection (DATABASE_URL) via the pg driver adapter.
 * Migrations use DIRECT_URL through prisma.config.ts - never at runtime.
 * The connection is lazy: the API boots even when the database is not configured yet.
 */
@Injectable()
export class PrismaService extends PrismaClient implements OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);

  constructor(config: ConfigService<Env, true>) {
    const connectionString = config.get('DATABASE_URL', { infer: true });
    super({ adapter: new PrismaPg({ connectionString: connectionString || undefined }) });
    if (!connectionString) {
      this.logger.warn('DATABASE_URL is not set - database features are unavailable.');
    }
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect();
  }
}
