import { createHash } from 'node:crypto';
import {
  Body,
  ConflictException,
  Controller,
  Delete,
  Get,
  Injectable,
  Logger,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsEnum,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import {
  GenderTarget,
  InventoryTransactionType,
  PerfumeConcentration,
  ProductBadge,
} from '../generated/prisma/client.js';
import { AuthModule } from '../auth/auth.module.js';
import { Public, RequirePermissions } from '../common/decorators/auth.decorators.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import type { Env } from '../config/env.js';
import { PrismaService } from '../prisma/prisma.service.js';

export class CreateProductDto {
  @ApiProperty({ example: 'royal-imperial-oud' })
  @IsString()
  @MaxLength(120)
  slug!: string;

  @ApiProperty({ example: 'Royal Imperial Oud' })
  @IsString()
  @MaxLength(160)
  name!: string;

  @ApiProperty({ example: 'Inspired by Creed Royal Oud' })
  @IsString()
  @MaxLength(160)
  inspiredBy!: string;

  @ApiPropertyOptional({ example: 'Aged Agarwood, Pink Pepper & Cedar' })
  @IsOptional()
  @IsString()
  subtitle?: string;

  @ApiProperty({ example: 'oud' })
  @IsString()
  categorySlug!: string;

  @ApiPropertyOptional({ enum: GenderTarget, default: GenderTarget.UNISEX })
  @IsOptional()
  @IsEnum(GenderTarget)
  gender?: GenderTarget;

  @ApiPropertyOptional({ enum: ProductBadge })
  @IsOptional()
  @IsEnum(ProductBadge)
  badge?: ProductBadge;

  @ApiProperty({ example: 'Regal agarwood, pink pepper berry, and Sicilian lemon over cedar.' })
  @IsString()
  shortDescription!: string;

  @ApiProperty({ example: 'A majestic wood and leather composition inspired by Persian palaces.' })
  @IsString()
  story!: string;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  topNotes?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  heartNotes?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  baseNotes?: string[];

  @ApiPropertyOptional({ example: '12 – 14 Hours' })
  @IsOptional()
  @IsString()
  longevity?: string;

  @ApiPropertyOptional({ example: 'Strong & Refined' })
  @IsOptional()
  @IsString()
  sillage?: string;

  @ApiPropertyOptional({ example: 'EZ-RIO' })
  @IsOptional()
  @IsString()
  skuPrefix?: string;

  @ApiPropertyOptional({ example: 2490 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  basePriceInr50ml?: number;

  @ApiPropertyOptional({ example: 140 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  basePriceAed50ml?: number;

  @ApiPropertyOptional({ example: 145 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  basePriceQar50ml?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isLimitedEdition?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isBestseller?: boolean;

  @ApiPropertyOptional({ example: false })
  @IsOptional()
  @IsBoolean()
  isNewArrival?: boolean;

  @ApiPropertyOptional({ example: 'https://res.cloudinary.com/...' })
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional({ example: 'ezzance/products/...' })
  @IsOptional()
  @IsString()
  cloudinaryPublicId?: string;
}

export class UpdateProductDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  inspiredBy?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  subtitle?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  shortDescription?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  story?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  categorySlug?: string;

  @ApiPropertyOptional({ enum: GenderTarget })
  @IsOptional()
  @IsEnum(GenderTarget)
  gender?: GenderTarget;

  @ApiPropertyOptional({ enum: ProductBadge })
  @IsOptional()
  @IsEnum(ProductBadge)
  badge?: ProductBadge;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isFeatured?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isBestseller?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isLimitedEdition?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isNewArrival?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  imageUrl?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cloudinaryPublicId?: string | null;
}

@Injectable()
export class ProductsService {
  private readonly logger = new Logger(ProductsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  private async deleteFromCloudinary(publicId?: string | null): Promise<void> {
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

      await fetch(`https://api.cloudinary.com/v1_1/${cloudName}/image/destroy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formBody.toString(),
      });
    } catch (err) {
      this.logger.warn(
        `Cloudinary destroy failed for ${cleanId}: ${err instanceof Error ? err.message : 'error'}`,
      );
    }
  }

  async findAll(params: {
    countryCode?: string;
    categorySlug?: string;
    gender?: string;
    filter?: string;
    search?: string;
  }) {
    const countryCode = params.countryCode?.toUpperCase();

    const products = await this.prisma.product.findMany({
      where: {
        isActive: true,
        deletedAt: null,
        ...(params.categorySlug ? { category: { slug: params.categorySlug } } : {}),
        ...(params.gender && params.gender !== 'All'
          ? {
              gender: {
                in: [params.gender.toUpperCase() as GenderTarget, GenderTarget.UNISEX],
              },
            }
          : {}),
        ...(params.filter === 'bestsellers' ? { isBestseller: true } : {}),
        ...(params.filter === 'new' ? { isNewArrival: true } : {}),
        ...(params.filter === 'limited' ? { isLimitedEdition: true } : {}),
        ...(params.filter === 'featured' ? { isFeatured: true } : {}),
        ...(params.search
          ? {
              OR: [
                { name: { contains: params.search, mode: 'insensitive' } },
                { inspiredBy: { contains: params.search, mode: 'insensitive' } },
                { subtitle: { contains: params.search, mode: 'insensitive' } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
        variants: {
          where: { isActive: true, deletedAt: null },
          include: {
            inventory: true,
            countryPrices: {
              where: {
                isActive: true,
                ...(countryCode ? { country: { code: countryCode } } : {}),
              },
              include: { country: true, currency: true },
            },
          },
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: [{ isFeatured: 'desc' }, { createdAt: 'asc' }],
    });

    return products;
  }

  async findByIdentifier(idOrSlug: string, countryCode?: string) {
    const code = countryCode?.toUpperCase();
    const product = await this.prisma.product.findFirst({
      where: {
        deletedAt: null,
        OR: [{ slug: idOrSlug }, { id: idOrSlug }],
      },
      include: {
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
        variants: {
          where: { isActive: true, deletedAt: null },
          include: {
            inventory: true,
            countryPrices: {
              where: {
                isActive: true,
                ...(code ? { country: { code } } : {}),
              },
              include: { country: true, currency: true },
            },
          },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    if (!product) {
      throw new NotFoundException(`Product '${idOrSlug}' not found.`);
    }
    return product;
  }

  async create(dto: CreateProductDto) {
    const slug = dto.slug.toLowerCase().trim();
    const existing = await this.prisma.product.findUnique({ where: { slug } });
    if (existing) {
      throw new ConflictException(`Product slug '${slug}' already exists.`);
    }

    const category = await this.prisma.category.findUnique({
      where: { slug: dto.categorySlug },
    });
    if (!category) {
      throw new NotFoundException(`Category '${dto.categorySlug}' not found.`);
    }

    const countries = await this.prisma.country.findMany({ where: { isActive: true } });
    const skuPrefix =
      dto.skuPrefix?.toUpperCase() ||
      `EZ-${dto.name
        .split(' ')
        .map((w) => w[0])
        .join('')
        .toUpperCase()
        .slice(0, 4)}`;

    const inr50 = dto.basePriceInr50ml ?? 1990;
    const aed50 = dto.basePriceAed50ml ?? 115;
    const qar50 = dto.basePriceQar50ml ?? 120;

    return this.prisma.$transaction(async (tx) => {
      const product = await tx.product.create({
        data: {
          categoryId: category.id,
          slug,
          name: dto.name.trim(),
          inspiredBy: dto.inspiredBy.trim(),
          subtitle: dto.subtitle,
          shortDescription: dto.shortDescription,
          story: dto.story,
          gender: dto.gender ?? GenderTarget.UNISEX,
          badge: dto.badge,
          topNotes: dto.topNotes ?? [],
          heartNotes: dto.heartNotes ?? [],
          baseNotes: dto.baseNotes ?? [],
          longevity: dto.longevity ?? '12+ Hours',
          sillage: dto.sillage ?? 'Strong & Refined',
          occasions: ['Signature Luxury', 'Evening Wear'],
          isFeatured: dto.isFeatured ?? false,
          isBestseller: dto.isBestseller ?? false,
          isNewArrival: dto.isNewArrival ?? false,
          isLimitedEdition: dto.isLimitedEdition ?? false,
        },
      });

      if (dto.imageUrl && dto.imageUrl.trim()) {
        await tx.productImage.create({
          data: {
            productId: product.id,
            url: dto.imageUrl.trim(),
            cloudinaryPublicId: dto.cloudinaryPublicId ?? null,
            altText: dto.name.trim(),
            isPrimary: true,
            sortOrder: 1,
          },
        });
      }

      const sizes = [
        {
          sizeLabel: '30ml',
          volumeMl: 30,
          concentration: PerfumeConcentration.EAU_DE_PARFUM,
          factor: 0.72,
          isDefault: false,
          sortOrder: 1,
          stock: 25,
        },
        {
          sizeLabel: '50ml',
          volumeMl: 50,
          concentration: PerfumeConcentration.EAU_DE_PARFUM,
          factor: 1.0,
          isDefault: true,
          sortOrder: 2,
          stock: 40,
        },
        {
          sizeLabel: '100ml',
          volumeMl: 100,
          concentration: PerfumeConcentration.EXTRAIT_DE_PARFUM,
          factor: 1.45,
          isDefault: false,
          sortOrder: 3,
          stock: 18,
        },
      ];

      for (const s of sizes) {
        const sku = `${skuPrefix}-${s.sizeLabel.toUpperCase()}`;
        const variant = await tx.productVariant.create({
          data: {
            productId: product.id,
            sku,
            sizeLabel: s.sizeLabel,
            volumeMl: s.volumeMl,
            concentration: s.concentration,
            isDefault: s.isDefault,
            sortOrder: s.sortOrder,
          },
        });

        const inv = await tx.inventory.create({
          data: {
            variantId: variant.id,
            stockOnHand: s.stock,
            reservedQuantity: 0,
            lowStockThreshold: 15,
          },
        });

        await tx.inventoryTransaction.create({
          data: {
            inventoryId: inv.id,
            type: InventoryTransactionType.INITIAL_STOCK,
            quantityDelta: s.stock,
            balanceAfter: s.stock,
            referenceType: 'PRODUCT_CREATE',
            referenceId: product.id,
            note: `Initial stock for ${sku}`,
          },
        });

        for (const c of countries) {
          const baseAmount =
            c.code === 'IN'
              ? inr50
              : c.code === 'AE'
                ? aed50
                : c.code === 'QA'
                  ? qar50
                  : c.code === 'SA'
                    ? qar50 + 5
                    : c.code === 'US'
                      ? 38
                      : 32;
          await tx.countryPrice.create({
            data: {
              variantId: variant.id,
              countryId: c.id,
              currencyId: c.currencyId,
              currencyCode: c.currencyCode,
              amount: Math.round(baseAmount * s.factor),
            },
          });
        }
      }

      return product;
    });
  }

  async update(id: string, dto: UpdateProductDto) {
    const existing = await this.prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: 'asc' } } },
    });
    if (!existing) throw new NotFoundException('Product not found.');

    const { categorySlug, imageUrl, cloudinaryPublicId, ...rest } = dto;
    let categoryId: string | undefined;
    if (categorySlug) {
      const cat = await this.prisma.category.findUnique({
        where: { slug: categorySlug },
      });
      if (!cat) {
        throw new NotFoundException(`Category '${categorySlug}' not found.`);
      }
      categoryId = cat.id;
    }

    if (imageUrl !== undefined) {
      const primaryImg = existing.images[0];
      const trimmedUrl = imageUrl.trim();

      if (!trimmedUrl) {
        if (primaryImg) {
          if (primaryImg.cloudinaryPublicId) {
            void this.deleteFromCloudinary(primaryImg.cloudinaryPublicId);
          }
          await this.prisma.productImage.delete({ where: { id: primaryImg.id } });
        }
      } else if (primaryImg) {
        if (
          primaryImg.cloudinaryPublicId &&
          primaryImg.url !== trimmedUrl &&
          primaryImg.cloudinaryPublicId !== cloudinaryPublicId
        ) {
          void this.deleteFromCloudinary(primaryImg.cloudinaryPublicId);
        }
        await this.prisma.productImage.update({
          where: { id: primaryImg.id },
          data: {
            url: trimmedUrl,
            cloudinaryPublicId: cloudinaryPublicId ?? primaryImg.cloudinaryPublicId,
            altText: rest.name?.trim() || existing.name,
          },
        });
      } else {
        await this.prisma.productImage.create({
          data: {
            productId: existing.id,
            url: trimmedUrl,
            cloudinaryPublicId: cloudinaryPublicId ?? null,
            altText: rest.name?.trim() || existing.name,
            isPrimary: true,
            sortOrder: 1,
          },
        });
      }
    }

    return this.prisma.product.update({
      where: { id },
      data: {
        ...rest,
        ...(categoryId ? { categoryId } : {}),
      },
      include: {
        category: true,
        images: { orderBy: { sortOrder: 'asc' } },
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.product.findUnique({ where: { id } });
    if (!existing) throw new NotFoundException('Product not found.');
    return this.prisma.product.update({
      where: { id },
      data: { isActive: false, deletedAt: new Date() },
    });
  }
}

@ApiTags('Products')
@UseGuards(JwtAuthGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly products: ProductsService) {}

  @Public()
  @Get()
  @ResponseMessage('Products retrieved successfully')
  @ApiOperation({
    summary:
      'List products with 30ml/50ml/100ml variants, stock, and country-specific pricing',
  })
  findAll(
    @Query('country') countryCode?: string,
    @Query('category') categorySlug?: string,
    @Query('gender') gender?: string,
    @Query('filter') filter?: string,
    @Query('search') search?: string,
  ) {
    return this.products.findAll({
      countryCode,
      categorySlug,
      gender,
      filter,
      search,
    });
  }

  @Public()
  @Get(':id')
  @ResponseMessage('Product retrieved successfully')
  @ApiOperation({ summary: 'Get a single product by slug or UUID' })
  findOne(@Param('id') idOrSlug: string, @Query('country') countryCode?: string) {
    return this.products.findByIdentifier(idOrSlug, countryCode);
  }

  @Post()
  @RequirePermissions('products.write')
  @ResponseMessage('Product created successfully')
  @ApiOperation({
    summary:
      'Create a new fragrance with 30ml, 50ml, and 100ml variants, stock, and multi-country prices',
  })
  create(@Body() dto: CreateProductDto) {
    return this.products.create(dto);
  }

  @Patch(':id')
  @RequirePermissions('products.write')
  @ResponseMessage('Product updated successfully')
  @ApiOperation({ summary: 'Update a fragrance (Admin)' })
  update(@Param('id') id: string, @Body() dto: UpdateProductDto) {
    return this.products.update(id, dto);
  }

  @Delete(':id')
  @RequirePermissions('products.write')
  @ResponseMessage('Product archived successfully')
  @ApiOperation({ summary: 'Soft-delete a fragrance (Admin)' })
  remove(@Param('id') id: string) {
    return this.products.remove(id);
  }
}

@Module({
  imports: [AuthModule],
  controllers: [ProductsController],
  providers: [ProductsService],
  exports: [ProductsService],
})
export class ProductsModule {}
