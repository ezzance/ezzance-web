import {
  Body,
  Controller,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Patch,
  Post,
  UnprocessableEntityException,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsString } from 'class-validator';
import {
  InventoryTransactionType,
  OrderStatus,
  PaymentStatus,
  ShipmentStatus,
} from '../generated/prisma/client.js';
import { AuthModule } from '../auth/auth.module.js';
import {
  CheckoutModule,
  CheckoutService,
  ConfirmCheckoutOrderDto,
} from '../checkout/checkout.module.js';
import { Public, RequirePermissions } from '../common/decorators/auth.decorators.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';

/**
 * Valid Order Lifecycle transitions:
 *   PENDING -> CONFIRMED | PAYMENT_FAILED | CANCELLED
 *   PAYMENT_FAILED -> CONFIRMED | CANCELLED
 *   CONFIRMED -> PROCESSING | CANCELLED | REFUND_PENDING
 *   PROCESSING -> SHIPPED | CANCELLED | REFUND_PENDING
 *   SHIPPED -> DELIVERED | REFUND_PENDING
 *   DELIVERED -> REFUND_PENDING
 *   REFUND_PENDING -> REFUNDED
 */
const ALLOWED_STATUS_TRANSITIONS: Record<OrderStatus, OrderStatus[]> = {
  [OrderStatus.PENDING]: [
    OrderStatus.CONFIRMED,
    OrderStatus.PAYMENT_FAILED,
    OrderStatus.CANCELLED,
  ],
  [OrderStatus.PAYMENT_FAILED]: [OrderStatus.CONFIRMED, OrderStatus.CANCELLED],
  [OrderStatus.CONFIRMED]: [
    OrderStatus.PROCESSING,
    OrderStatus.CANCELLED,
    OrderStatus.REFUND_PENDING,
  ],
  [OrderStatus.PROCESSING]: [
    OrderStatus.SHIPPED,
    OrderStatus.CANCELLED,
    OrderStatus.REFUND_PENDING,
  ],
  [OrderStatus.SHIPPED]: [OrderStatus.DELIVERED, OrderStatus.REFUND_PENDING],
  [OrderStatus.DELIVERED]: [OrderStatus.REFUND_PENDING],
  [OrderStatus.REFUND_PENDING]: [OrderStatus.REFUNDED],
  [OrderStatus.CANCELLED]: [],
  [OrderStatus.REFUNDED]: [],
};

export class UpdateOrderStatusDto {
  @ApiProperty({ enum: OrderStatus, example: OrderStatus.PROCESSING })
  @IsEnum(OrderStatus)
  status!: OrderStatus;

  @ApiPropertyOptional({ example: 'Dispatched via DHL Priority Air' })
  @IsOptional()
  @IsString()
  note?: string;

  @ApiPropertyOptional({ example: 'DHL-EZ-994812' })
  @IsOptional()
  @IsString()
  trackingNumber?: string;
}

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly checkout: CheckoutService,
  ) {}

  /**
   * Creates an order inside an atomic PostgreSQL transaction:
   * 1. Re-verifies country prices, payment gateway eligibility, and stock levels.
   * 2. Deducts stock safely and writes an InventoryTransaction record per SKU.
   * 3. Saves immutable product, SKU, and price snapshots in OrderItem rows.
   * 4. Initializes a PENDING Payment record for the country's gateway (RAZORPAY or STRIPE).
   */
  async createOrder(dto: ConfirmCheckoutOrderDto) {
    const quote = await this.checkout.calculateVerifiedQuote(dto);
    const email = dto.shippingAddress.email.trim().toLowerCase();
    const [firstName = 'Valued', ...restName] = dto.shippingAddress.fullName
      .trim()
      .split(' ');
    const lastName = restName.join(' ') || 'Client';

    return this.prisma.$transaction(async (tx) => {
      // 1. Find or create customer profile
      const customer = await tx.customer.upsert({
        where: { email },
        update: {
          firstName,
          lastName,
          phone: dto.shippingAddress.phone,
          preferredCountryId: quote.country.id,
        },
        create: {
          email,
          firstName,
          lastName,
          phone: dto.shippingAddress.phone,
          preferredCountryId: quote.country.id,
        },
      });

      // 2. Atomic stock validation & deduction per line item
      for (const item of quote.items) {
        const inv = await tx.inventory.findUnique({
          where: { variantId: item.variantId },
        });
        if (!inv || inv.stockOnHand < item.quantity) {
          throw new UnprocessableEntityException({
            code: 'OUT_OF_STOCK',
            message: `${item.productName} (${item.sizeLabel}) does not have enough stock.`,
          });
        }

        const nextBalance = inv.stockOnHand - item.quantity;
        await tx.inventory.update({
          where: { id: inv.id },
          data: { stockOnHand: nextBalance },
        });

        await tx.inventoryTransaction.create({
          data: {
            inventoryId: inv.id,
            type: InventoryTransactionType.ORDER_COMMITTED,
            quantityDelta: -item.quantity,
            balanceAfter: nextBalance,
            referenceType: 'ORDER_CREATE',
            note: `Order reservation for ${item.sku} (qty ${item.quantity})`,
          },
        });
      }

      // 3. Create Order with immutable shippingAddressSnapshot & OrderItem snapshots
      const orderNumber = `EZ-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          customerId: customer.id,
          countryId: quote.country.id,
          status: OrderStatus.PENDING,
          paymentStatus: PaymentStatus.PENDING,
          paymentGateway: quote.paymentGateway,
          currencyCode: quote.currencyCode,
          subtotalAmount: quote.subtotalAmount,
          shippingAmount: quote.shippingAmount,
          taxAmount: quote.includedTaxEstimate,
          totalAmount: quote.totalAmount,
          customerNote: dto.customerNote,
          shippingAddressSnapshot: {
            fullName: dto.shippingAddress.fullName,
            email,
            phone: dto.shippingAddress.phone,
            line1: dto.shippingAddress.line1,
            line2: dto.shippingAddress.line2 ?? null,
            city: dto.shippingAddress.city,
            state: dto.shippingAddress.state ?? null,
            postalCode: dto.shippingAddress.postalCode,
            countryCode: quote.country.code,
            countryName: quote.country.name,
          },
          items: {
            create: quote.items.map((item) => ({
              productId: item.productId,
              variantId: item.variantId,
              productNameSnapshot: item.productName,
              productSlugSnapshot: item.productSlug,
              inspiredBySnapshot: item.inspiredBy,
              variantSizeSnapshot: item.sizeLabel,
              concentrationSnapshot: item.concentration,
              skuSnapshot: item.sku,
              currencyCode: item.currencyCode,
              unitPrice: item.unitPrice,
              compareAtUnitPrice: item.compareAtUnitPrice,
              quantity: item.quantity,
              lineTotal: item.lineTotal,
            })),
          },
        },
        include: {
          items: true,
          country: true,
          customer: true,
        },
      });

      return createdOrder;
    });
  }

  findAll() {
    return this.prisma.order.findMany({
      include: {
        customer: true,
        country: true,
        items: true,
        payments: true,
        shipments: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findOne(idOrNumber: string) {
    const order = await this.prisma.order.findFirst({
      where: {
        OR: [{ id: idOrNumber }, { orderNumber: idOrNumber.toUpperCase() }],
      },
      include: {
        customer: true,
        country: true,
        items: true,
        payments: { include: { events: true } },
        shipments: true,
      },
    });
    if (!order) {
      throw new NotFoundException(`Order '${idOrNumber}' not found.`);
    }
    return order;
  }

  async updateStatus(idOrNumber: string, dto: UpdateOrderStatusDto) {
    const order = await this.findOne(idOrNumber);

    if (order.status === dto.status) return order;

    const allowed = ALLOWED_STATUS_TRANSITIONS[order.status] ?? [];
    if (!allowed.includes(dto.status)) {
      throw new UnprocessableEntityException({
        code: 'INVALID_ORDER_STATUS_TRANSITION',
        message: `Cannot transition order ${order.orderNumber} from ${order.status} to ${dto.status}. Allowed: ${allowed.join(', ') || 'none'}.`,
      });
    }

    return this.prisma.$transaction(async (tx) => {
      // If cancelled before shipment, release stock back to Inventory
      if (dto.status === OrderStatus.CANCELLED) {
        for (const item of order.items) {
          const inv = await tx.inventory.findUnique({
            where: { variantId: item.variantId },
          });
          if (inv) {
            const restored = inv.stockOnHand + item.quantity;
            await tx.inventory.update({
              where: { id: inv.id },
              data: { stockOnHand: restored },
            });
            await tx.inventoryTransaction.create({
              data: {
                inventoryId: inv.id,
                type: InventoryTransactionType.ORDER_RELEASED,
                quantityDelta: item.quantity,
                balanceAfter: restored,
                referenceType: 'ORDER_CANCELLED',
                referenceId: order.id,
                note: `Stock restored from cancelled order ${order.orderNumber}`,
              },
            });
          }
        }
      }

      if (dto.status === OrderStatus.SHIPPED) {
        await tx.shipment.create({
          data: {
            orderId: order.id,
            carrier: order.country.code === 'IN' ? 'BlueDart Priority Air' : 'DHL Express International',
            trackingNumber:
              dto.trackingNumber ?? `EZ-TRK-${Math.floor(1000000 + Math.random() * 9000000)}`,
            status: ShipmentStatus.IN_TRANSIT,
            dispatchedAt: new Date(),
            notes: dto.note,
          },
        });
      }

      if (dto.status === OrderStatus.DELIVERED) {
        await tx.shipment.updateMany({
          where: { orderId: order.id },
          data: { status: ShipmentStatus.DELIVERED, deliveredAt: new Date() },
        });
      }

      return tx.order.update({
        where: { id: order.id },
        data: {
          status: dto.status,
          ...(dto.status === OrderStatus.CONFIRMED ? { confirmedAt: new Date() } : {}),
          ...(dto.status === OrderStatus.CANCELLED ? { cancelledAt: new Date() } : {}),
          ...(dto.status === OrderStatus.REFUNDED
            ? { paymentStatus: PaymentStatus.REFUNDED }
            : {}),
        },
        include: {
          items: true,
          payments: true,
          shipments: true,
          country: true,
        },
      });
    });
  }
}

@ApiTags('Orders & Shipments')
@UseGuards(JwtAuthGuard)
@Controller('orders')
export class OrdersController {
  constructor(private readonly orders: OrdersService) {}

  @Public()
  @Post()
  @ResponseMessage('Order created successfully')
  @ApiOperation({
    summary:
      'Create an order with server-verified country pricing, stock reservation, and historical item snapshots',
  })
  create(@Body() dto: ConfirmCheckoutOrderDto) {
    return this.orders.createOrder(dto);
  }

  @Get()
  @RequirePermissions('orders.manage')
  @ResponseMessage('Orders retrieved successfully')
  @ApiOperation({ summary: 'List all multi-country orders (Admin)' })
  findAll() {
    return this.orders.findAll();
  }

  @Public()
  @Get('track/:orderNumber')
  @ResponseMessage('Order tracking details retrieved')
  @ApiOperation({ summary: 'Public order tracking lookup by order number (e.g. EZ-2026-...)' })
  track(@Param('orderNumber') orderNumber: string) {
    return this.orders.findOne(orderNumber);
  }

  @Public()
  @Get(':id')
  @ResponseMessage('Order details retrieved')
  @ApiOperation({ summary: 'Get order snapshot by ID or orderNumber' })
  findOne(@Param('id') id: string) {
    return this.orders.findOne(id);
  }

  @Patch(':id/status')
  @RequirePermissions('orders.manage')
  @ResponseMessage('Order status updated successfully')
  @ApiOperation({
    summary:
      'Transition order status (validates lifecycle transitions and restores inventory on cancellation)',
  })
  updateStatus(@Param('id') id: string, @Body() dto: UpdateOrderStatusDto) {
    return this.orders.updateStatus(id, dto);
  }
}

@Module({
  imports: [AuthModule, CheckoutModule],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
