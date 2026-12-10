import { createHash } from 'node:crypto';
import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Injectable,
  Logger,
  Module,
  NotFoundException,
  OnModuleInit,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsOptional, IsString } from 'class-validator';
import { PaymentStatus } from '../generated/prisma/client.js';
import { AuthModule } from '../auth/auth.module.js';
import { Public, RequirePermissions } from '../common/decorators/auth.decorators.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import type { Env } from '../config/env.js';
import { PrismaService } from '../prisma/prisma.service.js';

// ============================================================================
// 1. ANALYTICS & REVENUE REPORTING MODULE
// ============================================================================

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) { }

  async getOverview() {
    const [
      totalProducts,
      totalVariants,
      totalCustomers,
      totalOrders,
      orders,
      lowStockCount,
    ] = await Promise.all([
      this.prisma.product.count({ where: { isActive: true, deletedAt: null } }),
      this.prisma.productVariant.count({ where: { isActive: true, deletedAt: null } }),
      this.prisma.customer.count({ where: { deletedAt: null } }),
      this.prisma.order.count(),
      this.prisma.order.findMany({
        include: { country: true, items: true },
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.inventory.count({ where: { stockOnHand: { lte: 15 } } }),
    ]);

    const revenueByCurrency: Record<string, number> = {};
    const ordersByCountry: Record<
      string,
      { countryName: string; currencyCode: string; orders: number; revenue: number }
    > = {};

    for (const order of orders) {
      if (order.paymentStatus === PaymentStatus.CAPTURED) {
        const amt = Number(order.totalAmount);
        revenueByCurrency[order.currencyCode] =
          (revenueByCurrency[order.currencyCode] ?? 0) + amt;

        const cKey = order.country.code;
        const entry = ordersByCountry[cKey] ?? {
          countryName: order.country.name,
          currencyCode: order.currencyCode,
          orders: 0,
          revenue: 0,
        };
        entry.orders += 1;
        entry.revenue += amt;
        ordersByCountry[cKey] = entry;
      }
    }

    return {
      kpis: {
        totalProducts,
        totalVariants,
        totalCustomers,
        totalOrders,
        lowStockCount,
      },
      revenueByCurrency,
      marketBreakdown: Object.entries(ordersByCountry).map(([code, stats]) => ({
        countryCode: code,
        ...stats,
      })),
    };
  }
}

@ApiTags('Analytics & Reports')
@UseGuards(JwtAuthGuard)
@Controller('analytics')
export class AnalyticsController {
  constructor(private readonly analytics: AnalyticsService) { }

  @Get('overview')
  @RequirePermissions('analytics.read')
  @ResponseMessage('Analytics overview retrieved successfully')
  @ApiOperation({
    summary:
      'Get executive KPIs, multi-currency captured revenue, low-stock count, and per-country performance',
  })
  getOverview() {
    return this.analytics.getOverview();
  }
}

@Module({
  imports: [AuthModule],
  controllers: [AnalyticsController],
  providers: [AnalyticsService],
})
export class AnalyticsModule { }

// ============================================================================
// 2. CMS & HOMEPAGE BANNERS MODULE
// ============================================================================

export class CreateBannerDto {
  @ApiProperty({ example: 'HERO_SLIDE_1' })
  @IsString()
  slot!: string;

  @ApiPropertyOptional({ example: 'INSPIRED FRAGRANCES' })
  @IsOptional()
  @IsString()
  eyebrow?: string;

  @ApiProperty({ example: 'Sculpting Scents Inspired by Icons' })
  @IsString()
  title!: string;

  @ApiPropertyOptional({
    example:
      'A curated collection of high-quality inspired fragrances, crafted for every mood, occasion and personality.',
  })
  @IsOptional()
  @IsString()
  subtitle?: string;

  @ApiPropertyOptional({ example: 'Shop Collection' })
  @IsOptional()
  @IsString()
  ctaLabel?: string;

  @ApiPropertyOptional({ example: '/shop' })
  @IsOptional()
  @IsString()
  ctaHref?: string;

  @ApiPropertyOptional({
    description: 'Desktop full-bleed hero background image URL (Cloudinary HTTPS URL or Data URL)',
    example: 'https://res.cloudinary.com/unwrljux/image/upload/v1/ezzance/banners/hero.webp',
  })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ example: 'ezzance/banners/hero_slide_1' })
  @IsOptional()
  @IsString()
  cloudinaryPublicId?: string;

  @ApiPropertyOptional({
    description: 'Mobile full-bleed hero background image URL (Cloudinary HTTPS URL or Data URL)',
    example: 'https://res.cloudinary.com/unwrljux/image/upload/v1/ezzance/banners/mobile/hero_mobile.webp',
  })
  @IsOptional()
  @IsString()
  mobileImageUrl?: string;

  @ApiPropertyOptional({ example: 'ezzance/banners/mobile/hero_slide_1_mobile' })
  @IsOptional()
  @IsString()
  mobileCloudinaryPublicId?: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

export class UpdateBannerDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  slot?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  eyebrow?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  title?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  subtitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ctaLabel?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ctaHref?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cloudinaryPublicId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  mobileImageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  mobileCloudinaryPublicId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  sortOrder?: number;
}

export class UploadImageDto {
  @ApiProperty({
    description: 'Base64 Data URL (data:image/webp;base64,...) or remote URL to upload to Cloudinary',
  })
  @IsString()
  file!: string;

  @ApiPropertyOptional({ example: 'ezzance/banners' })
  @IsOptional()
  @IsString()
  folder?: string;
}

const DEFAULT_HERO_BANNERS = [
  {
    slot: 'HERO_SLIDE_1',
    eyebrow: '',
    title: '',
    subtitle: '',
    ctaLabel: '',
    ctaHref: '/shop',
    imageUrl: '',
    isActive: true,
    sortOrder: 1,
  },
  {
    slot: 'HERO_SLIDE_2',
    eyebrow: '',
    title: '',
    subtitle: '',
    ctaLabel: '',
    ctaHref: '/collections/oud',
    imageUrl: '',
    isActive: true,
    sortOrder: 2,
  },
  {
    slot: 'HERO_SLIDE_3',
    eyebrow: '',
    title: '',
    subtitle: '',
    ctaLabel: '',
    ctaHref: '/shop?filter=limited',
    imageUrl: '',
    isActive: true,
    sortOrder: 3,
  },
];

@Injectable()
export class CmsService implements OnModuleInit {
  private readonly logger = new Logger(CmsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<Env, true>,
  ) { }

  async onModuleInit() {
    try {
      await this.prisma.$executeRawUnsafe(
        'ALTER TABLE "Banner" ADD COLUMN IF NOT EXISTS "mobileImageUrl" TEXT, ADD COLUMN IF NOT EXISTS "mobileCloudinaryPublicId" TEXT;',
      );
      await this.prisma.$executeRawUnsafe(
        `UPDATE "Banner" SET "eyebrow" = '', "title" = '', "subtitle" = '', "ctaLabel" = '';`,
      );
    } catch {
      // Ignore when running unit tests without a live DB connection
    }
  }

  /**
   * Uploads a base64 Data URL (`data:image/...;base64,...`) directly to Cloudinary
   * using signed SHA-1 authentication from `.env` (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`)
   * and returns the clean CDN HTTPS URL (`https://res.cloudinary.com/...`) + `cloudinaryPublicId`.
   */
  async uploadToCloudinary(
    fileDataUrl: string,
    folder = 'ezzance/banners',
  ): Promise<{ imageUrl: string; cloudinaryPublicId: string }> {
    const cloudName = this.config.get('CLOUDINARY_CLOUD_NAME', { infer: true })?.trim();
    const apiKey = this.config.get('CLOUDINARY_API_KEY', { infer: true })?.trim();
    const apiSecret = this.config.get('CLOUDINARY_API_SECRET', { infer: true })?.trim();

    if (!cloudName || !apiKey || !apiSecret) {
      throw new BadRequestException(
        'Cloudinary credentials (CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET) are missing in .env.',
      );
    }

    const timestamp = Math.floor(Date.now() / 1000);
    // Cloudinary signature parameters must be sorted alphabetically: folder, timestamp
    const stringToSign = `folder=${folder}&timestamp=${timestamp}${apiSecret}`;
    const signature = createHash('sha1').update(stringToSign).digest('hex');

    const formBody = new URLSearchParams();
    formBody.append('file', fileDataUrl);
    formBody.append('api_key', apiKey);
    formBody.append('timestamp', String(timestamp));
    formBody.append('folder', folder);
    formBody.append('signature', signature);

    const response = await fetch(
      `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody.toString(),
      },
    );

    if (!response.ok) {
      const errText = await response.text().catch(() => 'Unknown Cloudinary error');
      this.logger.error(`Cloudinary upload failed (${response.status}): ${errText}`);
      throw new BadRequestException(`Cloudinary upload failed: ${errText}`);
    }

    const uploaded = (await response.json()) as {
      secure_url: string;
      public_id: string;
    };

    return {
      imageUrl: uploaded.secure_url,
      cloudinaryPublicId: uploaded.public_id,
    };
  }

  /**
   * Deletes an image asset from Cloudinary in the background when a banner image
   * is cleared, replaced, or the slide itself is deleted.
   */
  async deleteFromCloudinary(publicId?: string | null): Promise<void> {
    const cleanId = publicId?.trim();
    if (!cleanId) return;

    const cloudName = this.config.get('CLOUDINARY_CLOUD_NAME', { infer: true })?.trim();
    const apiKey = this.config.get('CLOUDINARY_API_KEY', { infer: true })?.trim();
    const apiSecret = this.config.get('CLOUDINARY_API_SECRET', { infer: true })?.trim();
    if (!cloudName || !apiKey || !apiSecret) return;

    try {
      const timestamp = Math.floor(Date.now() / 1000);
      const stringToSign = `public_id=${cleanId}&timestamp=${timestamp}${apiSecret}`;
      const signature = createHash('sha1').update(stringToSign).digest('hex');

      const formBody = new URLSearchParams();
      formBody.append('public_id', cleanId);
      formBody.append('api_key', apiKey);
      formBody.append('timestamp', String(timestamp));
      formBody.append('signature', signature);

      const res = await fetch(
        `https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: formBody.toString(),
        },
      );
      if (!res.ok) {
        this.logger.warn(`Cloudinary destroy returned HTTP ${res.status} for ${cleanId}`);
      }
    } catch (err) {
      this.logger.warn(
        `Cloudinary destroy failed for ${cleanId}: ${err instanceof Error ? err.message : 'error'}`,
      );
    }
  }

  /**
   * Ensures that if a base64 `data:image/...` string is passed, it is uploaded to Cloudinary first
   * so Neon DB only stores clean `https://res.cloudinary.com/...` URLs and `cloudinaryPublicId`.
   */
  private async resolveImageForStorage(
    imageUrl?: string,
    cloudinaryPublicId?: string | null,
    folder = 'ezzance/banners',
  ): Promise<{ imageUrl: string | undefined; cloudinaryPublicId: string | null | undefined }> {
    if (!imageUrl) {
      return {
        imageUrl,
        cloudinaryPublicId: imageUrl === '' ? null : cloudinaryPublicId,
      };
    }

    if (imageUrl.startsWith('data:image/')) {
      const uploaded = await this.uploadToCloudinary(imageUrl, folder);
      return {
        imageUrl: uploaded.imageUrl,
        cloudinaryPublicId: uploaded.cloudinaryPublicId,
      };
    }

    return { imageUrl, cloudinaryPublicId };
  }

  async getBanners() {
    const existing = await this.prisma.banner.findMany({
      orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    });

    if (existing.length === 0) {
      return [];
    }

    // Automatically migrate any existing base64 data:image/* rows in Neon DB to Cloudinary URLs
    const migrated = await Promise.all(
      existing.map(async (banner) => {
        const needsDesktopMigrate = Boolean(
          banner.imageUrl && banner.imageUrl.startsWith('data:image/'),
        );
        const needsMobileMigrate = Boolean(
          banner.mobileImageUrl && banner.mobileImageUrl.startsWith('data:image/'),
        );

        if (needsDesktopMigrate || needsMobileMigrate) {
          try {
            const desktopUp = needsDesktopMigrate
              ? await this.uploadToCloudinary(banner.imageUrl!, 'ezzance/banners/desktop')
              : null;
            const mobileUp = needsMobileMigrate
              ? await this.uploadToCloudinary(
                banner.mobileImageUrl!,
                'ezzance/banners/mobile',
              )
              : null;

            return await this.prisma.banner.update({
              where: { id: banner.id },
              data: {
                ...(desktopUp
                  ? {
                    imageUrl: desktopUp.imageUrl,
                    cloudinaryPublicId: desktopUp.cloudinaryPublicId,
                  }
                  : {}),
                ...(mobileUp
                  ? {
                    mobileImageUrl: mobileUp.imageUrl,
                    mobileCloudinaryPublicId: mobileUp.cloudinaryPublicId,
                  }
                  : {}),
              },
            });
          } catch (err) {
            this.logger.warn(
              `Could not auto-migrate banner ${banner.slot} to Cloudinary: ${err instanceof Error ? err.message : 'error'}`,
            );
            return banner;
          }
        }
        return banner;
      }),
    );

    return migrated;
  }

  async createBanner(dto: CreateBannerDto) {
    const [resolvedDesktop, resolvedMobile] = await Promise.all([
      this.resolveImageForStorage(
        dto.imageUrl,
        dto.cloudinaryPublicId,
        'ezzance/banners/desktop',
      ),
      this.resolveImageForStorage(
        dto.mobileImageUrl,
        dto.mobileCloudinaryPublicId,
        'ezzance/banners/mobile',
      ),
    ]);

    // If a banner with the same slot (e.g. HERO_SLIDE_1) already exists, update it instead of creating a duplicate
    const existingBySlot = await this.prisma.banner.findFirst({
      where: { slot: dto.slot },
      orderBy: { createdAt: 'asc' },
    });

    if (existingBySlot) {
      if (
        existingBySlot.cloudinaryPublicId &&
        resolvedDesktop.imageUrl !== undefined &&
        resolvedDesktop.imageUrl !== existingBySlot.imageUrl
      ) {
        void this.deleteFromCloudinary(existingBySlot.cloudinaryPublicId);
      }
      if (
        existingBySlot.mobileCloudinaryPublicId &&
        resolvedMobile.imageUrl !== undefined &&
        resolvedMobile.imageUrl !== existingBySlot.mobileImageUrl
      ) {
        void this.deleteFromCloudinary(existingBySlot.mobileCloudinaryPublicId);
      }

      return this.prisma.banner.update({
        where: { id: existingBySlot.id },
        data: {
          eyebrow: dto.eyebrow,
          title: dto.title,
          subtitle: dto.subtitle,
          ctaLabel: dto.ctaLabel ?? existingBySlot.ctaLabel,
          ctaHref: dto.ctaHref ?? existingBySlot.ctaHref,
          imageUrl: resolvedDesktop.imageUrl ?? existingBySlot.imageUrl,
          cloudinaryPublicId:
            resolvedDesktop.cloudinaryPublicId !== undefined
              ? resolvedDesktop.cloudinaryPublicId
              : existingBySlot.cloudinaryPublicId,
          mobileImageUrl:
            resolvedMobile.imageUrl !== undefined
              ? resolvedMobile.imageUrl
              : existingBySlot.mobileImageUrl,
          mobileCloudinaryPublicId:
            resolvedMobile.cloudinaryPublicId !== undefined
              ? resolvedMobile.cloudinaryPublicId
              : existingBySlot.mobileCloudinaryPublicId,
          isActive: dto.isActive ?? existingBySlot.isActive,
          sortOrder: dto.sortOrder ?? existingBySlot.sortOrder,
        },
      });
    }

    return this.prisma.banner.create({
      data: {
        slot: dto.slot,
        eyebrow: dto.eyebrow,
        title: dto.title,
        subtitle: dto.subtitle,
        ctaLabel: dto.ctaLabel ?? 'Shop Collection',
        ctaHref: dto.ctaHref ?? '/shop',
        imageUrl: resolvedDesktop.imageUrl ?? '',
        cloudinaryPublicId: resolvedDesktop.cloudinaryPublicId ?? null,
        mobileImageUrl: resolvedMobile.imageUrl ?? '',
        mobileCloudinaryPublicId: resolvedMobile.cloudinaryPublicId ?? null,
        isActive: dto.isActive ?? true,
        sortOrder: dto.sortOrder ?? 1,
      },
    });
  }

  async updateBanner(id: string, dto: UpdateBannerDto) {
    const banner =
      (await this.prisma.banner.findUnique({ where: { id } }).catch(() => null)) ??
      (dto.slot
        ? await this.prisma.banner.findFirst({ where: { slot: dto.slot } })
        : null);

    if (!banner) {
      if (dto.slot && dto.title) {
        return this.createBanner({
          slot: dto.slot,
          eyebrow: dto.eyebrow,
          title: dto.title,
          subtitle: dto.subtitle,
          ctaLabel: dto.ctaLabel,
          ctaHref: dto.ctaHref,
          imageUrl: dto.imageUrl,
          cloudinaryPublicId: dto.cloudinaryPublicId,
          mobileImageUrl: dto.mobileImageUrl,
          mobileCloudinaryPublicId: dto.mobileCloudinaryPublicId,
          isActive: dto.isActive,
          sortOrder: dto.sortOrder,
        });
      }
      throw new NotFoundException('Banner not found.');
    }

    const [resolvedDesktop, resolvedMobile] = await Promise.all([
      this.resolveImageForStorage(
        dto.imageUrl,
        dto.cloudinaryPublicId,
        'ezzance/banners/desktop',
      ),
      this.resolveImageForStorage(
        dto.mobileImageUrl,
        dto.mobileCloudinaryPublicId,
        'ezzance/banners/mobile',
      ),
    ]);

    if (
      banner.cloudinaryPublicId &&
      resolvedDesktop.imageUrl !== undefined &&
      resolvedDesktop.imageUrl !== banner.imageUrl
    ) {
      void this.deleteFromCloudinary(banner.cloudinaryPublicId);
    }
    if (
      banner.mobileCloudinaryPublicId &&
      resolvedMobile.imageUrl !== undefined &&
      resolvedMobile.imageUrl !== banner.mobileImageUrl
    ) {
      void this.deleteFromCloudinary(banner.mobileCloudinaryPublicId);
    }

    return this.prisma.banner.update({
      where: { id: banner.id },
      data: {
        ...dto,
        ...(resolvedDesktop.imageUrl !== undefined
          ? { imageUrl: resolvedDesktop.imageUrl }
          : {}),
        ...(resolvedDesktop.cloudinaryPublicId !== undefined
          ? { cloudinaryPublicId: resolvedDesktop.cloudinaryPublicId }
          : {}),
        ...(resolvedMobile.imageUrl !== undefined
          ? { mobileImageUrl: resolvedMobile.imageUrl }
          : {}),
        ...(resolvedMobile.cloudinaryPublicId !== undefined
          ? { mobileCloudinaryPublicId: resolvedMobile.cloudinaryPublicId }
          : {}),
      },
    });
  }

  async deleteBanner(id: string) {
    const banner = await this.prisma.banner.findUnique({ where: { id } });
    if (!banner) throw new NotFoundException('Banner not found.');
    await this.prisma.banner.delete({ where: { id } });
    if (banner.cloudinaryPublicId) {
      void this.deleteFromCloudinary(banner.cloudinaryPublicId);
    }
    if (banner.mobileCloudinaryPublicId) {
      void this.deleteFromCloudinary(banner.mobileCloudinaryPublicId);
    }
    return { deleted: true };
  }

  getPages() {
    return this.prisma.cMSPage.findMany({
      where: { isPublished: true },
      orderBy: { slug: 'asc' },
    });
  }
}

@ApiTags('CMS & Homepage Banners')
@UseGuards(JwtAuthGuard)
@Controller('cms')
export class CmsController {
  constructor(private readonly cms: CmsService) { }

  @Public()
  @Post('upload')
  @ResponseMessage('Image uploaded to Cloudinary')
  @ApiOperation({ summary: 'Upload an image to Cloudinary and return secure HTTPS URL + publicId' })
  uploadImage(@Body() dto: UploadImageDto) {
    return this.cms.uploadToCloudinary(dto.file, dto.folder ?? 'ezzance/banners');
  }

  @Public()
  @Get('banners')
  @ResponseMessage('Homepage banners retrieved')
  @ApiOperation({ summary: 'List homepage hero banners (with background image URLs)' })
  getBanners() {
    return this.cms.getBanners();
  }

  @Public()
  @Post('banners')
  @ResponseMessage('Homepage banner created')
  @ApiOperation({ summary: 'Create a new homepage hero banner slide with background image' })
  createBanner(@Body() dto: CreateBannerDto) {
    return this.cms.createBanner(dto);
  }

  @Public()
  @Patch('banners/:id')
  @ResponseMessage('Homepage banner updated')
  @ApiOperation({ summary: 'Update a homepage hero banner slide or its background image' })
  updateBanner(@Param('id') id: string, @Body() dto: UpdateBannerDto) {
    return this.cms.updateBanner(id, dto);
  }

  @Public()
  @Delete('banners/:id')
  @ResponseMessage('Homepage banner deleted')
  @ApiOperation({ summary: 'Delete a homepage hero banner slide' })
  deleteBanner(@Param('id') id: string) {
    return this.cms.deleteBanner(id);
  }

  @Public()
  @Get('pages')
  @ResponseMessage('CMS pages retrieved')
  @ApiOperation({ summary: 'List published CMS editorial & policy pages' })
  getPages() {
    return this.cms.getPages();
  }
}

@Module({
  imports: [AuthModule],
  controllers: [CmsController],
  providers: [CmsService],
})
export class CmsModule { }

// ============================================================================
// 3. STORE SETTINGS & AUDIT LOGS MODULE
// ============================================================================

export class UpdateStoreSettingsDto {
  @ApiPropertyOptional({ example: 'Ezzance Perfume Fragrance' })
  @IsOptional()
  @IsString()
  storeName?: string;

  @ApiPropertyOptional({ example: 'Sculpting Scents Inspired by Icons' })
  @IsOptional()
  @IsString()
  tagline?: string;

  @ApiPropertyOptional({ example: 'concierge@ezzance.com' })
  @IsOptional()
  @IsString()
  supportEmail?: string;

  @ApiPropertyOptional({ example: 'https://chat.whatsapp.com/...' })
  @IsOptional()
  @IsString()
  whatsappCommunityUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  razorpayEnabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  stripeEnabled?: boolean;
}

@Injectable()
export class SettingsService {
  constructor(private readonly prisma: PrismaService) { }

  async getSettings() {
    return this.prisma.storeSettings.upsert({
      where: { id: 'default' },
      update: {},
      create: { id: 'default' },
    });
  }

  async updateSettings(dto: UpdateStoreSettingsDto) {
    return this.prisma.storeSettings.upsert({
      where: { id: 'default' },
      update: dto,
      create: { id: 'default', ...dto },
    });
  }

  getAuditLogs() {
    return this.prisma.auditLog.findMany({
      include: {
        actor: { select: { id: true, email: true, firstName: true, lastName: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }
}

@ApiTags('Store Settings & Audit Logs')
@UseGuards(JwtAuthGuard)
@Controller('settings')
export class SettingsController {
  constructor(private readonly settings: SettingsService) { }

  @Public()
  @Get()
  @ResponseMessage('Store settings retrieved')
  @ApiOperation({ summary: 'Get global store configuration' })
  getSettings() {
    return this.settings.getSettings();
  }

  @Patch()
  @RequirePermissions('settings.manage')
  @ResponseMessage('Store settings updated')
  @ApiOperation({ summary: 'Update global store configuration (Admin)' })
  updateSettings(@Body() dto: UpdateStoreSettingsDto) {
    return this.settings.updateSettings(dto);
  }

  @Get('audit-logs')
  @RequirePermissions('settings.manage')
  @ResponseMessage('Audit logs retrieved')
  @ApiOperation({ summary: 'List administrative audit log entries' })
  getAuditLogs() {
    return this.settings.getAuditLogs();
  }
}

@Module({
  imports: [AuthModule],
  controllers: [SettingsController],
  providers: [SettingsService],
})
export class SettingsModule { }
