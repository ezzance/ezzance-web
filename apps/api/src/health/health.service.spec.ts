import { describe, expect, it, jest } from '@jest/globals';
import { ConfigService } from '@nestjs/config';
import { HealthService } from './health.service.js';
import type { PrismaService } from '../prisma/prisma.service.js';

describe('HealthService', () => {
  const config = (url: string) => ({ get: () => url }) as unknown as ConfigService<never, true>;

  it('reports database as not_configured when DATABASE_URL is empty', async () => {
    const service = new HealthService({} as PrismaService, config(''));
    const result = await service.check();
    expect(result.status).toBe('ok');
    expect(result.checks.database).toBe('not_configured');
  });

  it('reports degraded when the database query fails', async () => {
    const prisma = {
      $queryRaw: jest.fn<() => Promise<unknown>>().mockRejectedValue(new Error('boom')),
    };
    const service = new HealthService(prisma as unknown as PrismaService, config('postgresql://x'));
    const result = await service.check();
    expect(result.status).toBe('degraded');
    expect(result.checks.database).toBe('down');
  });

  it('reports up when the database query succeeds', async () => {
    const prisma = {
      $queryRaw: jest.fn<() => Promise<unknown>>().mockResolvedValue([{ '?column?': 1 }]),
    };
    const service = new HealthService(prisma as unknown as PrismaService, config('postgresql://x'));
    expect((await service.check()).checks.database).toBe('up');
  });
});
