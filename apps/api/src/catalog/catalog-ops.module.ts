import {
  Body,
  ConflictException,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Patch,
  Post,
  Query,
  UnprocessableEntityException,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import {
  InventoryTransactionType,
  PerfumeConcentration,
} from '../generated/prisma/client.js';
import { AuthModule } from '../auth/auth.module.js';
import {
  CurrentUser,
  Public,
  RequirePermissions,
} from '../common/decorators/auth.decorators.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import type { JwtClaims } from '../common/utils/crypto.util.js';
import { PrismaService } from '../prisma/prisma.service.js';

// ============================================================================
// 1. PRODUCT VARIANTS MODULE (30ml, 50ml, 100ml)
// ============================================================================

export class CreateVariantDto {
  @ApiProperty()
  @IsString()
  productId!: string;

  @ApiProperty({ example: 'EZ-SMW-200ML' })
  @IsString()
  @MaxLength(60)
  sku!: string;

  @ApiProperty({ example: '200ml' })
  @IsString()
  @MaxLength(30)
  sizeLabel!: string;

  @ApiProperty({ example: 200 })
  @IsInt()
  @Min(5)
  volumeMl!: number;

  @ApiPropertyOptional({
    enum: PerfumeConcentration,
    default: PerfumeConcentration.EXTRAIT_DE_PARFUM,
  })
  @IsOptional()
  @IsEnum(PerfumeConcentration)
  concentration?: PerfumeConcentration;

  @ApiPropertyOptional({ example: 20 })
  @IsOptional()
  @IsInt()
  @Min(0)
  initialStock?: number;
}

@Injectable()
export class ProductVariantsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.productVariant.findMany({
      where: { isActive: true, deletedAt: null },
      include: {
        product: { include: { category: true } },
        inventory: true,
        countryPrices: { include: { country: true, currency: true } },
      },
      orderBy: [{ product: { name: 'asc' } }, { sortOrder: 'asc' }],
    });
  }

  async create(dto: CreateVariantDto) {
    const sku = dto.sku.toUpperCase().trim();
    const existing = await this.prisma.productVariant.findUnique({ where: { sku } });
    if (existing) {
      throw new ConflictException(`Variant SKU '${sku}' already exists.`);
    }

    const stock = dto.initialStock ?? 0;
    return this.prisma.$transaction(async (tx) => {
      const variant = await tx.productVariant.create({
        data: {
          productId: dto.productId,
          sku,
          sizeLabel: dto.sizeLabel,
          volumeMl: dto.volumeMl,
          concentration: dto.concentration ?? PerfumeConcentration.EAU_DE_PARFUM,
        },
      });

      const inv = await tx.inventory.create({
        data: {
          variantId: variant.id,
          stockOnHand: stock,
          reservedQuantity: 0,
        },
      });

      if (stock > 0) {
        await tx.inventoryTransaction.create({
          data: {
            inventoryId: inv.id,
            type: InventoryTransactionType.INITIAL_STOCK,
            quantityDelta: stock,
            balanceAfter: stock,
            referenceType: 'VARIANT_CREATE',
            referenceId: variant.id,
          },
        });
      }

      return variant;
    });
  }
}

@ApiTags('Product Variants')
@UseGuards(JwtAuthGuard)
@Controller('variants')
export class ProductVariantsController {
  constructor(private readonly variants: ProductVariantsService) {}

  @Public()
  @Get()
  @ResponseMessage('Product variants retrieved successfully')
  @ApiOperation({ summary: 'List all bottle variants (30ml, 50ml, 100ml) with SKUs, stock, and prices' })
  findAll() {
    return this.variants.findAll();
  }

  @Post()
  @RequirePermissions('products.write')
  @ResponseMessage('Product variant created successfully')
  @ApiOperation({ summary: 'Add a new size variant to a fragrance (Admin)' })
  create(@Body() dto: CreateVariantDto) {
    return this.variants.create(dto);
  }
}

@Module({
  imports: [AuthModule],
  controllers: [ProductVariantsController],
  providers: [ProductVariantsService],
  exports: [ProductVariantsService],
})
export class ProductVariantsModule {}

// ============================================================================
// 2. MULTI-COUNTRY PRICING MODULE
// ============================================================================

export class UpsertCountryPriceDto {
  @ApiProperty({ example: 'EZ-SMW-50ML' })
  @IsString()
  sku!: string;

  @ApiProperty({ example: 'IN' })
  @IsString()
  @MaxLength(4)
  countryCode!: string;

  @ApiProperty({ example: 1990 })
  @IsNumber()
  @Min(1)
  amount!: number;

  @ApiPropertyOptional({ example: 2490 })
  @IsOptional()
  @IsNumber()
  @Min(1)
  compareAtAmount?: number;
}

@Injectable()
export class PricingService {
  constructor(private readonly prisma: PrismaService) {}

  findMatrix(countryCode?: string) {
    const code = countryCode?.toUpperCase();
    return this.prisma.countryPrice.findMany({
      where: {
        isActive: true,
        ...(code ? { country: { code } } : {}),
      },
      include: {
        country: true,
        currency: true,
        variant: {
          include: {
            product: { select: { id: true, slug: true, name: true, categoryId: true } },
          },
        },
      },
      orderBy: [{ variant: { sku: 'asc' } }, { country: { sortOrder: 'asc' } }],
    });
  }

  async upsertPrice(dto: UpsertCountryPriceDto) {
    const variant = await this.prisma.productVariant.findUnique({
      where: { sku: dto.sku.toUpperCase().trim() },
    });
    if (!variant) {
      throw new NotFoundException(`Variant with SKU '${dto.sku}' not found.`);
    }

    const country = await this.prisma.country.findUnique({
      where: { code: dto.countryCode.toUpperCase().trim() },
    });
    if (!country) {
      throw new NotFoundException(`Country '${dto.countryCode}' not found.`);
    }

    return this.prisma.countryPrice.upsert({
      where: {
        variantId_countryId: {
          variantId: variant.id,
          countryId: country.id,
        },
      },
      update: {
        currencyId: country.currencyId,
        currencyCode: country.currencyCode,
        amount: dto.amount,
        compareAtAmount: dto.compareAtAmount ?? null,
      },
      create: {
        variantId: variant.id,
        countryId: country.id,
        currencyId: country.currencyId,
        currencyCode: country.currencyCode,
        amount: dto.amount,
        compareAtAmount: dto.compareAtAmount ?? null,
      },
      include: { country: true, currency: true, variant: true },
    });
  }
}

@ApiTags('Country-Specific Pricing')
@UseGuards(JwtAuthGuard)
@Controller('pricing')
export class PricingController {
  constructor(private readonly pricing: PricingService) {}

  @Public()
  @Get()
  @ResponseMessage('Country pricing matrix retrieved successfully')
  @ApiOperation({ summary: 'Get manually configured selling prices per variant and country' })
  findMatrix(@Query('country') countryCode?: string) {
    return this.pricing.findMatrix(countryCode);
  }

  @Patch()
  @RequirePermissions('pricing.manage')
  @ResponseMessage('Country price updated successfully')
  @ApiOperation({ summary: 'Configure or update the exact selling price for a SKU in a country' })
  upsert(@Body() dto: UpsertCountryPriceDto) {
    return this.pricing.upsertPrice(dto);
  }
}

@Module({
  imports: [AuthModule],
  controllers: [PricingController],
  providers: [PricingService],
  exports: [PricingService],
})
export class PricingModule {}

// ============================================================================
// 3. INVENTORY & STOCK TRANSACTION LEDGER MODULE
// ============================================================================

export class AdjustInventoryDto {
  @ApiProperty({ example: 'EZ-SMW-50ML' })
  @IsString()
  sku!: string;

  @ApiProperty({ example: 25, description: 'Positive to add stock, negative to deduct' })
  @IsInt()
  quantityDelta!: number;

  @ApiPropertyOptional({
    enum: InventoryTransactionType,
    default: InventoryTransactionType.RESTOCK,
  })
  @IsOptional()
  @IsEnum(InventoryTransactionType)
  type?: InventoryTransactionType;

  @ApiPropertyOptional({ example: 'New batch maceration completed' })
  @IsOptional()
  @IsString()
  note?: string;
}

@Injectable()
export class InventoryService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.inventory.findMany({
      include: {
        variant: {
          include: {
            product: { select: { id: true, slug: true, name: true } },
          },
        },
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 5,
        },
      },
      orderBy: { stockOnHand: 'asc' },
    });
  }

  async adjustStock(dto: AdjustInventoryDto, actorUserId?: string) {
    const variant = await this.prisma.productVariant.findUnique({
      where: { sku: dto.sku.toUpperCase().trim() },
      include: { inventory: true },
    });
    if (!variant || !variant.inventory) {
      throw new NotFoundException(`Inventory record for SKU '${dto.sku}' not found.`);
    }

    const nextBalance = variant.inventory.stockOnHand + dto.quantityDelta;
    if (nextBalance < 0) {
      throw new UnprocessableEntityException({
        code: 'INSUFFICIENT_STOCK',
        message: `Cannot reduce stock below 0 (current stock: ${variant.inventory.stockOnHand}).`,
      });
    }

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.inventory.update({
        where: { id: variant.inventory!.id },
        data: { stockOnHand: nextBalance },
      });

      const transaction = await tx.inventoryTransaction.create({
        data: {
          inventoryId: updated.id,
          type: dto.type ?? InventoryTransactionType.RESTOCK,
          quantityDelta: dto.quantityDelta,
          balanceAfter: nextBalance,
          referenceType: 'ADMIN_ADJUSTMENT',
          note: dto.note ?? `Stock adjusted by ${dto.quantityDelta}`,
          performedById: actorUserId,
        },
      });

      return { inventory: updated, transaction };
    });
  }
}

@ApiTags('Inventory & Stock Ledger')
@UseGuards(JwtAuthGuard)
@Controller('inventory')
export class InventoryController {
  constructor(private readonly inventory: InventoryService) {}

  @Get()
  @RequirePermissions('inventory.manage')
  @ResponseMessage('Inventory ledger retrieved successfully')
  @ApiOperation({ summary: 'List all variant stock levels and recent transaction history' })
  findAll() {
    return this.inventory.findAll();
  }

  @Post('adjust')
  @RequirePermissions('inventory.manage')
  @ResponseMessage('Inventory stock adjusted successfully')
  @ApiOperation({ summary: 'Restock or adjust variant inventory inside a database transaction' })
  adjust(@Body() dto: AdjustInventoryDto, @CurrentUser() user?: JwtClaims) {
    return this.inventory.adjustStock(dto, user?.sub);
  }
}

@Module({
  imports: [AuthModule],
  controllers: [InventoryController],
  providers: [InventoryService],
  exports: [InventoryService],
})
export class InventoryModule {}
