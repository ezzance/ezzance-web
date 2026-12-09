import {
  Body,
  Controller,
  Delete,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  Query,
  UnprocessableEntityException,
} from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsEmail,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { Public } from '../common/decorators/auth.decorators.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';

// ============================================================================
// 1. PERSISTENT SHOPPING CART MODULE
// ============================================================================

export class AddCartItemDto {
  @ApiProperty({ example: 'guest-session-123' })
  @IsString()
  @MaxLength(120)
  sessionToken!: string;

  @ApiProperty({ example: 'IN' })
  @IsString()
  @MaxLength(4)
  countryCode!: string;

  @ApiProperty({ example: 'EZ-SMW-50ML' })
  @IsString()
  sku!: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  quantity!: number;
}

export class UpdateCartItemQuantityDto {
  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  quantity!: number;
}

@Injectable()
export class CartService {
  constructor(private readonly prisma: PrismaService) {}

  async getCart(sessionToken: string, countryCode = 'IN') {
    const country = await this.prisma.country.findUnique({
      where: { code: countryCode.toUpperCase() },
      include: { currency: true },
    });
    if (!country) {
      throw new NotFoundException(`Country '${countryCode}' is not supported.`);
    }

    let cart = await this.prisma.cart.findUnique({
      where: { sessionToken },
      include: {
        country: { include: { currency: true } },
        items: {
          include: {
            variant: {
              include: {
                product: true,
                inventory: true,
                countryPrices: {
                  where: { countryId: country.id, isActive: true },
                },
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: {
          sessionToken,
          countryId: country.id,
          currencyCode: country.currencyCode,
        },
        include: {
          country: { include: { currency: true } },
          items: {
            include: {
              variant: {
                include: {
                  product: true,
                  inventory: true,
                  countryPrices: {
                    where: { countryId: country.id, isActive: true },
                  },
                },
              },
            },
          },
        },
      });
    } else if (cart.countryId !== country.id) {
      cart = await this.prisma.cart.update({
        where: { id: cart.id },
        data: { countryId: country.id, currencyCode: country.currencyCode },
        include: {
          country: { include: { currency: true } },
          items: {
            include: {
              variant: {
                include: {
                  product: true,
                  inventory: true,
                  countryPrices: {
                    where: { countryId: country.id, isActive: true },
                  },
                },
              },
            },
          },
        },
      });
    }

    const subtotal = cart.items.reduce((sum, item) => {
      const price = Number(item.variant.countryPrices[0]?.amount ?? 0);
      return sum + price * item.quantity;
    }, 0);

    const freeThreshold = Number(country.freeShippingThreshold);
    const shippingFee =
      cart.items.length === 0 || subtotal >= freeThreshold
        ? 0
        : Number(country.standardShippingFee);

    return {
      id: cart.id,
      sessionToken: cart.sessionToken,
      countryCode: country.code,
      currencyCode: country.currencyCode,
      paymentGateway: country.paymentGateway,
      subtotal,
      shippingFee,
      total: subtotal + shippingFee,
      items: cart.items.map((item) => {
        const unitPrice = Number(item.variant.countryPrices[0]?.amount ?? 0);
        return {
          id: item.id,
          variantId: item.variantId,
          sku: item.variant.sku,
          sizeLabel: item.variant.sizeLabel,
          concentration: item.variant.concentration,
          productName: item.variant.product.name,
          productSlug: item.variant.product.slug,
          quantity: item.quantity,
          availableStock: item.variant.inventory?.stockOnHand ?? 0,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
        };
      }),
    };
  }

  async addItem(dto: AddCartItemDto) {
    const variant = await this.prisma.productVariant.findUnique({
      where: { sku: dto.sku.toUpperCase().trim() },
      include: { inventory: true },
    });
    if (!variant) {
      throw new NotFoundException(`Variant '${dto.sku}' not found.`);
    }

    const available = variant.inventory?.stockOnHand ?? 0;
    if (available < dto.quantity) {
      throw new UnprocessableEntityException({
        code: 'INSUFFICIENT_STOCK',
        message: `Requested quantity (${dto.quantity}) exceeds available stock (${available}).`,
      });
    }

    const currentCart = await this.getCart(dto.sessionToken, dto.countryCode);

    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_variantId: {
          cartId: currentCart.id,
          variantId: variant.id,
        },
      },
    });

    const nextQuantity = (existingItem?.quantity ?? 0) + dto.quantity;
    if (nextQuantity > available) {
      throw new UnprocessableEntityException({
        code: 'INSUFFICIENT_STOCK',
        message: `Only ${available} units of ${variant.sku} are available.`,
      });
    }

    await this.prisma.cartItem.upsert({
      where: {
        cartId_variantId: {
          cartId: currentCart.id,
          variantId: variant.id,
        },
      },
      update: { quantity: nextQuantity },
      create: {
        cartId: currentCart.id,
        variantId: variant.id,
        quantity: dto.quantity,
      },
    });

    return this.getCart(dto.sessionToken, dto.countryCode);
  }

  async updateItemQuantity(
    sessionToken: string,
    itemId: string,
    dto: UpdateCartItemQuantityDto,
    countryCode = 'IN',
  ) {
    const item = await this.prisma.cartItem.findUnique({
      where: { id: itemId },
      include: { variant: { include: { inventory: true } } },
    });
    if (!item) throw new NotFoundException('Cart item not found.');

    const available = item.variant.inventory?.stockOnHand ?? 0;
    if (dto.quantity > available) {
      throw new UnprocessableEntityException({
        code: 'INSUFFICIENT_STOCK',
        message: `Only ${available} units are available.`,
      });
    }

    await this.prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity: dto.quantity },
    });

    return this.getCart(sessionToken, countryCode);
  }

  async removeItem(sessionToken: string, itemId: string, countryCode = 'IN') {
    await this.prisma.cartItem.deleteMany({ where: { id: itemId } });
    return this.getCart(sessionToken, countryCode);
  }
}

@ApiTags('Shopping Cart')
@Controller('cart')
export class CartController {
  constructor(private readonly cart: CartService) {}

  @Public()
  @Get(':sessionToken')
  @ResponseMessage('Cart retrieved successfully')
  @ApiOperation({ summary: 'Get cart items and server-calculated country totals' })
  getCart(
    @Param('sessionToken') sessionToken: string,
    @Query('country') countryCode?: string,
  ) {
    return this.cart.getCart(sessionToken, countryCode);
  }

  @Public()
  @Post('items')
  @ResponseMessage('Item added to cart')
  @ApiOperation({ summary: 'Add a product variant to the cart with stock verification' })
  addItem(@Body() dto: AddCartItemDto) {
    return this.cart.addItem(dto);
  }

  @Public()
  @Patch(':sessionToken/items/:itemId')
  @ResponseMessage('Cart item quantity updated')
  @ApiOperation({ summary: 'Update cart item quantity' })
  updateQuantity(
    @Param('sessionToken') sessionToken: string,
    @Param('itemId') itemId: string,
    @Body() dto: UpdateCartItemQuantityDto,
    @Query('country') countryCode?: string,
  ) {
    return this.cart.updateItemQuantity(sessionToken, itemId, dto, countryCode);
  }

  @Public()
  @Delete(':sessionToken/items/:itemId')
  @ResponseMessage('Item removed from cart')
  @ApiOperation({ summary: 'Remove an item from the cart' })
  removeItem(
    @Param('sessionToken') sessionToken: string,
    @Param('itemId') itemId: string,
    @Query('country') countryCode?: string,
  ) {
    return this.cart.removeItem(sessionToken, itemId, countryCode);
  }
}

@Module({
  controllers: [CartController],
  providers: [CartService],
  exports: [CartService],
})
export class CartModule {}

// ============================================================================
// 2. CHECKOUT VALIDATION & SERVER-SIDE QUOTE MODULE
// ============================================================================

export class CheckoutLineItemInputDto {
  @ApiProperty({ example: 'EZ-SMW-50ML' })
  @IsString()
  sku!: string;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  quantity!: number;
}

export class CheckoutAddressInputDto {
  @ApiProperty({ example: 'Aarav Mehta' })
  @IsString()
  @MaxLength(120)
  fullName!: string;

  @ApiProperty({ example: 'aarav.mehta@example.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: '+91 98765 43210' })
  @IsString()
  @MaxLength(30)
  phone!: string;

  @ApiProperty({ example: '42 Atelier Residency, Linking Road, Bandra West' })
  @IsString()
  @MaxLength(200)
  line1!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  line2?: string;

  @ApiProperty({ example: 'Mumbai' })
  @IsString()
  @MaxLength(100)
  city!: string;

  @ApiPropertyOptional({ example: 'Maharashtra' })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({ example: '400050' })
  @IsString()
  @MaxLength(20)
  postalCode!: string;
}

export class ValidateCheckoutDto {
  @ApiProperty({ example: 'IN' })
  @IsString()
  @MaxLength(4)
  countryCode!: string;

  @ApiProperty({ type: [CheckoutLineItemInputDto] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => CheckoutLineItemInputDto)
  items!: CheckoutLineItemInputDto[];
}

export class ConfirmCheckoutOrderDto extends ValidateCheckoutDto {
  @ApiProperty({ type: CheckoutAddressInputDto })
  @ValidateNested()
  @Type(() => CheckoutAddressInputDto)
  shippingAddress!: CheckoutAddressInputDto;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  customerNote?: string;
}

@Injectable()
export class CheckoutService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * Server-side authoritative quote calculation.
   * Never trusts client-submitted prices, currency codes, or payment gateway choice.
   */
  async calculateVerifiedQuote(dto: ValidateCheckoutDto) {
    const country = await this.prisma.country.findUnique({
      where: { code: dto.countryCode.toUpperCase().trim() },
      include: { currency: true },
    });

    if (!country || !country.isActive) {
      throw new UnprocessableEntityException({
        code: 'UNSUPPORTED_COUNTRY',
        message: `Checkout is not available for country '${dto.countryCode}'.`,
      });
    }

    const skus = dto.items.map((i) => i.sku.toUpperCase().trim());
    const variants = await this.prisma.productVariant.findMany({
      where: { sku: { in: skus }, isActive: true, deletedAt: null },
      include: {
        product: true,
        inventory: true,
        countryPrices: {
          where: { countryId: country.id, isActive: true },
        },
      },
    });

    const variantBySku = new Map(variants.map((v) => [v.sku, v]));

    let subtotalAmount = 0;
    const verifiedItems: Array<{
      productId: string;
      variantId: string;
      sku: string;
      productName: string;
      productSlug: string;
      inspiredBy: string;
      sizeLabel: string;
      concentration: (typeof variants)[number]['concentration'];
      quantity: number;
      unitPrice: number;
      compareAtUnitPrice: number | null;
      lineTotal: number;
      currencyCode: string;
    }> = [];

    for (const reqItem of dto.items) {
      const normalizedSku = reqItem.sku.toUpperCase().trim();
      const variant = variantBySku.get(normalizedSku);
      if (!variant || !variant.product.isActive || variant.product.deletedAt) {
        throw new UnprocessableEntityException({
          code: 'VARIANT_UNAVAILABLE',
          message: `Fragrance SKU '${normalizedSku}' is no longer available.`,
        });
      }

      const stockOnHand = variant.inventory?.stockOnHand ?? 0;
      if (stockOnHand < reqItem.quantity) {
        throw new UnprocessableEntityException({
          code: 'INSUFFICIENT_STOCK',
          message: `Requested quantity (${reqItem.quantity}) for ${variant.product.name} (${variant.sizeLabel}) exceeds available stock (${stockOnHand}).`,
        });
      }

      const countryPrice = variant.countryPrices[0];
      if (!countryPrice) {
        throw new UnprocessableEntityException({
          code: 'COUNTRY_PRICE_NOT_CONFIGURED',
          message: `${variant.product.name} (${variant.sizeLabel}) does not have a selling price configured for ${country.name}.`,
        });
      }

      const unitPrice = Number(countryPrice.amount);
      const compareAtUnitPrice = countryPrice.compareAtAmount
        ? Number(countryPrice.compareAtAmount)
        : null;
      const lineTotal = unitPrice * reqItem.quantity;
      subtotalAmount += lineTotal;

      verifiedItems.push({
        productId: variant.productId,
        variantId: variant.id,
        sku: variant.sku,
        productName: variant.product.name,
        productSlug: variant.product.slug,
        inspiredBy: variant.product.inspiredBy,
        sizeLabel: variant.sizeLabel,
        concentration: variant.concentration,
        quantity: reqItem.quantity,
        unitPrice,
        compareAtUnitPrice,
        lineTotal,
        currencyCode: country.currencyCode,
      });
    }

    const freeThreshold = Number(country.freeShippingThreshold);
    const shippingAmount =
      subtotalAmount >= freeThreshold ? 0 : Number(country.standardShippingFee);
    const taxRate = Number(country.taxRatePercent);
    const taxAmount = Math.round(((subtotalAmount * taxRate) / 100) * 100) / 100;
    const totalAmount = subtotalAmount + shippingAmount;

    return {
      country: {
        id: country.id,
        code: country.code,
        name: country.name,
        currencyCode: country.currencyCode,
        currencySymbol: country.currency.symbol,
        paymentGateway: country.paymentGateway,
        freeShippingThreshold: freeThreshold,
      },
      currencyCode: country.currencyCode,
      paymentGateway: country.paymentGateway,
      subtotalAmount,
      shippingAmount,
      includedTaxEstimate: taxAmount,
      totalAmount,
      items: verifiedItems,
    };
  }
}

@ApiTags('Checkout')
@Controller('checkout')
export class CheckoutController {
  constructor(private readonly checkout: CheckoutService) {}

  @Public()
  @Post('validate')
  @ResponseMessage('Checkout quote verified successfully')
  @ApiOperation({
    summary:
      'Validate country, currency, stock availability, payment gateway eligibility (Razorpay vs Stripe) and compute authoritative server totals',
  })
  validate(@Body() dto: ValidateCheckoutDto) {
    return this.checkout.calculateVerifiedQuote(dto);
  }
}

@Module({
  controllers: [CheckoutController],
  providers: [CheckoutService],
  exports: [CheckoutService],
})
export class CheckoutModule {}
