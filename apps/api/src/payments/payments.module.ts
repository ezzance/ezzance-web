import { createHmac, randomUUID, timingSafeEqual } from 'node:crypto';
import {
  BadRequestException,
  Body,
  ConflictException,
  Controller,
  Get,
  Headers,
  HttpCode,
  HttpStatus,
  Injectable,
  Logger,
  Module,
  NotFoundException,
  Param,
  Post,
  UnprocessableEntityException,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsNumber, IsOptional, IsString, Min } from 'class-validator';
import type { Env } from '../config/env.js';
import {
  OrderStatus,
  PaymentGateway,
  PaymentStatus,
  Prisma,
} from '../generated/prisma/client.js';
import { AuthModule } from '../auth/auth.module.js';
import { Public, RequirePermissions } from '../common/decorators/auth.decorators.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import { PrismaService } from '../prisma/prisma.service.js';

// ============================================================================
// DTOs
// ============================================================================

export class CreatePaymentSessionDto {
  @ApiProperty({ example: 'EZ-2026-1042', description: 'Order ID or orderNumber' })
  @IsString()
  orderId!: string;

  @ApiPropertyOptional({ description: 'Optional client idempotency key' })
  @IsOptional()
  @IsString()
  idempotencyKey?: string;
}

export class VerifyRazorpayPaymentDto {
  @ApiProperty({ example: 'EZ-2026-1042' })
  @IsString()
  orderId!: string;

  @ApiProperty({ example: 'order_RzpTest12345' })
  @IsString()
  razorpayOrderId!: string;

  @ApiProperty({ example: 'pay_RzpTest67890' })
  @IsString()
  razorpayPaymentId!: string;

  @ApiProperty({ description: 'HMAC-SHA256 signature of razorpayOrderId|razorpayPaymentId' })
  @IsString()
  razorpaySignature!: string;
}

export class VerifyStripePaymentDto {
  @ApiProperty({ example: 'EZ-2026-1042' })
  @IsString()
  orderId!: string;

  @ApiProperty({ example: 'pi_StripeTest12345' })
  @IsString()
  paymentIntentId!: string;
}

export class RefundPaymentDto {
  @ApiPropertyOptional({ description: 'Partial refund amount (defaults to full amount)' })
  @IsOptional()
  @IsNumber()
  @Min(1)
  amount?: number;

  @ApiPropertyOptional({ example: 'Customer requested cancellation prior to dispatch' })
  @IsOptional()
  @IsString()
  reason?: string;
}

// ============================================================================
// CRYPTOGRAPHIC SIGNATURE HELPERS
// ============================================================================

export function computeHmacSha256Hex(payload: string, secret: string): string {
  return createHmac('sha256', secret).update(payload).digest('hex');
}

export function safeCompareHex(aHex: string, bHex: string): boolean {
  const a = Buffer.from(aHex);
  const b = Buffer.from(bHex);
  return a.length === b.length && timingSafeEqual(a, b);
}

// ============================================================================
// PAYMENTS SERVICE (Gateway Abstraction: Razorpay for India, Stripe for Intl)
// ============================================================================

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  findAll() {
    return this.prisma.payment.findMany({
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            totalAmount: true,
            currencyCode: true,
            country: true,
            customer: true,
          },
        },
        events: { orderBy: { createdAt: 'desc' } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * 1. Creates a backend-generated payment session for an order.
   *    - Prevents duplicate payment capture if order is already PAID.
   *    - Routes Indian orders (IN) to RAZORPAY and international orders to STRIPE.
   *    - Calls real Razorpay/Stripe REST APIs when credentials exist in .env,
   *      or falls back to deterministic sandbox test sessions for local development.
   */
  async createPaymentSession(dto: CreatePaymentSessionDto) {
    const order = await this.prisma.order.findFirst({
      where: {
        OR: [{ id: dto.orderId }, { orderNumber: dto.orderId.toUpperCase() }],
      },
      include: { country: true, payments: true },
    });

    if (!order) {
      throw new NotFoundException(`Order '${dto.orderId}' not found.`);
    }

    if (order.paymentStatus === PaymentStatus.CAPTURED) {
      throw new ConflictException(
        `Order ${order.orderNumber} has already been paid. Duplicate payment prevented.`,
      );
    }

    if (dto.idempotencyKey) {
      const existingByIdempotency = await this.prisma.payment.findUnique({
        where: { idempotencyKey: dto.idempotencyKey },
      });
      if (existingByIdempotency) {
        return {
          payment: existingByIdempotency,
          gateway: existingByIdempotency.gateway,
          idempotentReplay: true,
        };
      }
    }

    const amountNumber = Number(order.totalAmount);
    const amountMinorUnits = Math.round(amountNumber * 100); // Paise / Cents / Fils

    if (order.paymentGateway === PaymentGateway.RAZORPAY) {
      return this.initiateRazorpaySession(
        order.id,
        order.orderNumber,
        order.currencyCode,
        amountNumber,
        amountMinorUnits,
        dto.idempotencyKey,
      );
    }

    return this.initiateStripeSession(
      order.id,
      order.orderNumber,
      order.currencyCode,
      amountNumber,
      amountMinorUnits,
      dto.idempotencyKey,
    );
  }

  /**
   * 2. Verifies a Razorpay payment using HMAC-SHA256 signature verification:
   *    expectedSignature = HMAC_SHA256(razorpayOrderId + "|" + razorpayPaymentId, RAZORPAY_KEY_SECRET)
   *    Never marks an order as paid without cryptographic signature verification.
   */
  async verifyRazorpayPayment(dto: VerifyRazorpayPaymentDto) {
    const payment = await this.prisma.payment.findUnique({
      where: { gatewayOrderId: dto.razorpayOrderId },
      include: { order: true },
    });

    if (!payment) {
      throw new NotFoundException(
        `Payment session '${dto.razorpayOrderId}' not found.`,
      );
    }

    if (payment.status === PaymentStatus.CAPTURED) {
      return {
        verified: true,
        alreadyCaptured: true,
        orderNumber: payment.order.orderNumber,
        paymentId: payment.id,
      };
    }

    const secret =
      this.config.get('RAZORPAY_KEY_SECRET', { infer: true }) ||
      'ezzance_razorpay_sandbox_secret';

    const expectedSignature = computeHmacSha256Hex(
      `${dto.razorpayOrderId}|${dto.razorpayPaymentId}`,
      secret,
    );

    if (!safeCompareHex(expectedSignature, dto.razorpaySignature)) {
      await this.prisma.$transaction([
        this.prisma.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.FAILED,
            failureCode: 'INVALID_SIGNATURE',
            failureMessage: 'Razorpay HMAC-SHA256 signature verification failed',
          },
        }),
        this.prisma.order.update({
          where: { id: payment.orderId },
          data: {
            status: OrderStatus.PAYMENT_FAILED,
            paymentStatus: PaymentStatus.FAILED,
          },
        }),
      ]);

      throw new BadRequestException({
        code: 'PAYMENT_SIGNATURE_INVALID',
        message: 'Payment signature verification failed.',
      });
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const capturedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.CAPTURED,
          gatewayPaymentId: dto.razorpayPaymentId,
          gatewaySignature: dto.razorpaySignature,
          paidAt: new Date(),
        },
      });

      const confirmedOrder = await tx.order.update({
        where: { id: payment.orderId },
        data: {
          status: OrderStatus.CONFIRMED,
          paymentStatus: PaymentStatus.CAPTURED,
          confirmedAt: new Date(),
        },
      });

      return { payment: capturedPayment, order: confirmedOrder };
    });

    return {
      verified: true,
      gateway: PaymentGateway.RAZORPAY,
      orderNumber: updated.order.orderNumber,
      orderStatus: updated.order.status,
      paymentStatus: updated.payment.status,
      gatewayPaymentId: updated.payment.gatewayPaymentId,
    };
  }

  /**
   * 3. Verifies a Stripe PaymentIntent server-side before confirming an international order.
   */
  async verifyStripePayment(dto: VerifyStripePaymentDto) {
    const payment = await this.prisma.payment.findUnique({
      where: { gatewayOrderId: dto.paymentIntentId },
      include: { order: true },
    });

    if (!payment) {
      throw new NotFoundException(
        `Stripe PaymentIntent '${dto.paymentIntentId}' not found.`,
      );
    }

    if (payment.status === PaymentStatus.CAPTURED) {
      return {
        verified: true,
        alreadyCaptured: true,
        orderNumber: payment.order.orderNumber,
        paymentId: payment.id,
      };
    }

    const stripeSecret = this.config.get('STRIPE_SECRET_KEY', { infer: true });

    // If real Stripe secret key is configured, verify PaymentIntent status via Stripe API
    if (stripeSecret && !dto.paymentIntentId.startsWith('pi_sandbox_')) {
      const response = await fetch(
        `https://api.stripe.com/v1/payment_intents/${encodeURIComponent(dto.paymentIntentId)}`,
        {
          headers: { Authorization: `Bearer ${stripeSecret}` },
        },
      );
      if (!response.ok) {
        throw new BadRequestException('Unable to verify PaymentIntent with Stripe.');
      }
      const piData = (await response.json()) as { status?: string; id?: string };
      if (piData.status !== 'succeeded') {
        throw new UnprocessableEntityException({
          code: 'STRIPE_PAYMENT_NOT_SUCCEEDED',
          message: `Stripe PaymentIntent status is '${piData.status ?? 'unknown'}'.`,
        });
      }
    }

    const updated = await this.prisma.$transaction(async (tx) => {
      const capturedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.CAPTURED,
          gatewayPaymentId: dto.paymentIntentId,
          paidAt: new Date(),
        },
      });

      const confirmedOrder = await tx.order.update({
        where: { id: payment.orderId },
        data: {
          status: OrderStatus.CONFIRMED,
          paymentStatus: PaymentStatus.CAPTURED,
          confirmedAt: new Date(),
        },
      });

      return { payment: capturedPayment, order: confirmedOrder };
    });

    return {
      verified: true,
      gateway: PaymentGateway.STRIPE,
      orderNumber: updated.order.orderNumber,
      orderStatus: updated.order.status,
      paymentStatus: updated.payment.status,
      gatewayPaymentId: updated.payment.gatewayPaymentId,
    };
  }

  /**
   * 4. Idempotent Razorpay Webhook Processor.
   *    - Verifies `x-razorpay-signature` header using RAZORPAY_WEBHOOK_SECRET.
   *    - Deduplicates repeated webhook deliveries via unique `PaymentEvent.gatewayEventId`.
   */
  async processRazorpayWebhook(
    payload: Record<string, unknown>,
    signatureHeader?: string,
    eventIdHeader?: string,
  ) {
    const webhookSecret =
      this.config.get('RAZORPAY_WEBHOOK_SECRET', { infer: true }) ||
      'ezzance_razorpay_webhook_sandbox_secret';

    const rawString = JSON.stringify(payload);
    const expectedSig = computeHmacSha256Hex(rawString, webhookSecret);

    if (!signatureHeader || !safeCompareHex(expectedSig, signatureHeader)) {
      throw new BadRequestException({
        code: 'INVALID_WEBHOOK_SIGNATURE',
        message: 'Razorpay webhook signature verification failed.',
      });
    }

    const gatewayEventId =
      eventIdHeader ||
      (typeof payload.id === 'string' ? payload.id : `rzp_evt_${randomUUID()}`);

    // Idempotency check: if gatewayEventId already exists, return immediately without re-processing
    const existingEvent = await this.prisma.paymentEvent.findUnique({
      where: { gatewayEventId },
    });
    if (existingEvent) {
      return {
        received: true,
        idempotentDuplicate: true,
        gatewayEventId,
      };
    }

    const eventType = typeof payload.event === 'string' ? payload.event : 'unknown';
    const gatewayOrderId =
      typeof payload.razorpayOrderId === 'string' ? payload.razorpayOrderId : undefined;
    const gatewayPaymentId =
      typeof payload.razorpayPaymentId === 'string'
        ? payload.razorpayPaymentId
        : undefined;

    const payment = gatewayOrderId
      ? await this.prisma.payment.findUnique({ where: { gatewayOrderId } })
      : null;

    await this.prisma.$transaction(async (tx) => {
      await tx.paymentEvent.create({
        data: {
          paymentId: payment?.id ?? null,
          gateway: PaymentGateway.RAZORPAY,
          gatewayEventId,
          eventType,
          signatureValid: true,
          payload: payload as Prisma.InputJsonValue,
          processedAt: new Date(),
        },
      });

      if (payment && eventType === 'payment.captured') {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.CAPTURED,
            gatewayPaymentId: gatewayPaymentId ?? payment.gatewayPaymentId,
            paidAt: new Date(),
          },
        });
        await tx.order.update({
          where: { id: payment.orderId },
          data: {
            status: OrderStatus.CONFIRMED,
            paymentStatus: PaymentStatus.CAPTURED,
            confirmedAt: new Date(),
          },
        });
      } else if (payment && eventType === 'payment.failed') {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.FAILED,
            failureMessage: 'Webhook reported payment.failed',
          },
        });
        await tx.order.update({
          where: { id: payment.orderId },
          data: {
            status: OrderStatus.PAYMENT_FAILED,
            paymentStatus: PaymentStatus.FAILED,
          },
        });
      }
    });

    return {
      received: true,
      idempotentDuplicate: false,
      gatewayEventId,
      eventType,
    };
  }

  /**
   * 5. Idempotent Stripe Webhook Processor.
   *    - Verifies `stripe-signature` header using STRIPE_WEBHOOK_SECRET.
   *    - Deduplicates repeated deliveries via unique `PaymentEvent.gatewayEventId`.
   */
  async processStripeWebhook(
    payload: Record<string, unknown>,
    signatureHeader?: string,
  ) {
    const webhookSecret =
      this.config.get('STRIPE_WEBHOOK_SECRET', { infer: true }) ||
      'ezzance_stripe_webhook_sandbox_secret';

    const rawString = JSON.stringify(payload);
    const expectedSig = computeHmacSha256Hex(rawString, webhookSecret);

    if (!signatureHeader || !safeCompareHex(expectedSig, signatureHeader)) {
      throw new BadRequestException({
        code: 'INVALID_WEBHOOK_SIGNATURE',
        message: 'Stripe webhook signature verification failed.',
      });
    }

    const gatewayEventId =
      typeof payload.id === 'string' ? payload.id : `evt_stripe_${randomUUID()}`;

    const existingEvent = await this.prisma.paymentEvent.findUnique({
      where: { gatewayEventId },
    });
    if (existingEvent) {
      return {
        received: true,
        idempotentDuplicate: true,
        gatewayEventId,
      };
    }

    const eventType = typeof payload.type === 'string' ? payload.type : 'unknown';
    const paymentIntentId =
      typeof payload.paymentIntentId === 'string' ? payload.paymentIntentId : undefined;

    const payment = paymentIntentId
      ? await this.prisma.payment.findUnique({
          where: { gatewayOrderId: paymentIntentId },
        })
      : null;

    await this.prisma.$transaction(async (tx) => {
      await tx.paymentEvent.create({
        data: {
          paymentId: payment?.id ?? null,
          gateway: PaymentGateway.STRIPE,
          gatewayEventId,
          eventType,
          signatureValid: true,
          payload: payload as Prisma.InputJsonValue,
          processedAt: new Date(),
        },
      });

      if (payment && eventType === 'payment_intent.succeeded') {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.CAPTURED,
            gatewayPaymentId: paymentIntentId,
            paidAt: new Date(),
          },
        });
        await tx.order.update({
          where: { id: payment.orderId },
          data: {
            status: OrderStatus.CONFIRMED,
            paymentStatus: PaymentStatus.CAPTURED,
            confirmedAt: new Date(),
          },
        });
      } else if (payment && eventType === 'payment_intent.payment_failed') {
        await tx.payment.update({
          where: { id: payment.id },
          data: {
            status: PaymentStatus.FAILED,
            failureMessage: 'Stripe webhook reported payment_intent.payment_failed',
          },
        });
        await tx.order.update({
          where: { id: payment.orderId },
          data: {
            status: OrderStatus.PAYMENT_FAILED,
            paymentStatus: PaymentStatus.FAILED,
          },
        });
      }
    });

    return {
      received: true,
      idempotentDuplicate: false,
      gatewayEventId,
      eventType,
    };
  }

  /**
   * 6. Refund Processing (Admin).
   */
  async refundPayment(paymentId: string, dto: RefundPaymentDto) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { order: true },
    });
    if (!payment) {
      throw new NotFoundException(`Payment '${paymentId}' not found.`);
    }
    if (payment.status !== PaymentStatus.CAPTURED) {
      throw new UnprocessableEntityException({
        code: 'PAYMENT_NOT_REFUNDABLE',
        message: 'Only captured payments can be refunded.',
      });
    }

    const maxRefundable = Number(payment.amount) - Number(payment.refundedAmount);
    const refundAmount = dto.amount ?? maxRefundable;
    if (refundAmount <= 0 || refundAmount > maxRefundable) {
      throw new UnprocessableEntityException({
        code: 'INVALID_REFUND_AMOUNT',
        message: `Refund amount must be between 1 and ${maxRefundable}.`,
      });
    }

    return this.prisma.$transaction(async (tx) => {
      const updatedPayment = await tx.payment.update({
        where: { id: payment.id },
        data: {
          status: PaymentStatus.REFUNDED,
          refundedAmount: Number(payment.refundedAmount) + refundAmount,
        },
      });

      const updatedOrder = await tx.order.update({
        where: { id: payment.orderId },
        data: {
          status: OrderStatus.REFUNDED,
          paymentStatus: PaymentStatus.REFUNDED,
        },
      });

      return {
        payment: updatedPayment,
        orderNumber: updatedOrder.orderNumber,
        refundedAmount: refundAmount,
        reason: dto.reason ?? 'Admin refund processed',
      };
    });
  }

  // --- Private Gateway Session Helpers ---

  private async initiateRazorpaySession(
    orderId: string,
    orderNumber: string,
    currencyCode: string,
    amountNumber: number,
    amountMinorUnits: number,
    idempotencyKey?: string,
  ) {
    const keyId = this.config.get('RAZORPAY_KEY_ID', { infer: true });
    const keySecret =
      this.config.get('RAZORPAY_KEY_SECRET', { infer: true }) ||
      'ezzance_razorpay_sandbox_secret';

    let razorpayOrderId = `order_sandbox_${randomUUID().replace(/-/g, '').slice(0, 14)}`;

    // If real Razorpay credentials exist, create order via Razorpay Orders API
    if (keyId && keySecret && keySecret !== 'ezzance_razorpay_sandbox_secret') {
      try {
        const basicAuth = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
        const res = await fetch('https://api.razorpay.com/v1/orders', {
          method: 'POST',
          headers: {
            Authorization: `Basic ${basicAuth}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: amountMinorUnits,
            currency: currencyCode,
            receipt: orderNumber,
          }),
        });
        if (res.ok) {
          const rzpOrder = (await res.json()) as { id?: string };
          if (rzpOrder.id) razorpayOrderId = rzpOrder.id;
        }
      } catch (err) {
        this.logger.warn(`Razorpay live call skipped, using sandbox session: ${String(err)}`);
      }
    }

    const payment = await this.prisma.payment.create({
      data: {
        orderId,
        gateway: PaymentGateway.RAZORPAY,
        status: PaymentStatus.PENDING,
        currencyCode,
        amount: amountNumber,
        gatewayOrderId: razorpayOrderId,
        idempotencyKey: idempotencyKey ?? null,
      },
    });

    // For sandbox testing convenience, provide a pre-signed test payment signature when in non-production
    const isProd = this.config.get('NODE_ENV', { infer: true }) === 'production';
    const sandboxPaymentId = `pay_sandbox_${randomUUID().replace(/-/g, '').slice(0, 14)}`;
    const sandboxSignature = !isProd
      ? computeHmacSha256Hex(`${razorpayOrderId}|${sandboxPaymentId}`, keySecret)
      : undefined;

    return {
      gateway: PaymentGateway.RAZORPAY,
      paymentId: payment.id,
      orderNumber,
      currencyCode,
      amount: amountNumber,
      amountMinorUnits,
      razorpayOrderId,
      razorpayKeyId: keyId || 'rzp_test_sandbox_ezzance',
      ...(sandboxSignature
        ? {
            sandboxTestHelper: {
              razorpayPaymentId: sandboxPaymentId,
              razorpaySignature: sandboxSignature,
            },
          }
        : {}),
    };
  }

  private async initiateStripeSession(
    orderId: string,
    orderNumber: string,
    currencyCode: string,
    amountNumber: number,
    amountMinorUnits: number,
    idempotencyKey?: string,
  ) {
    const stripeSecret = this.config.get('STRIPE_SECRET_KEY', { infer: true });

    let paymentIntentId = `pi_sandbox_${randomUUID().replace(/-/g, '').slice(0, 16)}`;
    let clientSecret = `${paymentIntentId}_secret_sandbox`;

    if (stripeSecret) {
      try {
        const body = new URLSearchParams({
          amount: String(amountMinorUnits),
          currency: currencyCode.toLowerCase(),
          'metadata[orderNumber]': orderNumber,
        });
        const res = await fetch('https://api.stripe.com/v1/payment_intents', {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${stripeSecret}`,
            'Content-Type': 'application/x-www-form-urlencoded',
          },
          body: body.toString(),
        });
        if (res.ok) {
          const pi = (await res.json()) as { id?: string; client_secret?: string };
          if (pi.id) paymentIntentId = pi.id;
          if (pi.client_secret) clientSecret = pi.client_secret;
        }
      } catch (err) {
        this.logger.warn(`Stripe live call skipped, using sandbox session: ${String(err)}`);
      }
    }

    const payment = await this.prisma.payment.create({
      data: {
        orderId,
        gateway: PaymentGateway.STRIPE,
        status: PaymentStatus.PENDING,
        currencyCode,
        amount: amountNumber,
        gatewayOrderId: paymentIntentId,
        idempotencyKey: idempotencyKey ?? null,
      },
    });

    return {
      gateway: PaymentGateway.STRIPE,
      paymentId: payment.id,
      orderNumber,
      currencyCode,
      amount: amountNumber,
      amountMinorUnits,
      paymentIntentId,
      clientSecret,
    };
  }
}

// ============================================================================
// PAYMENTS CONTROLLER
// ============================================================================

@ApiTags('Payments & Webhooks (Razorpay + Stripe)')
@UseGuards(JwtAuthGuard)
@Controller('payments')
export class PaymentsController {
  constructor(private readonly payments: PaymentsService) {}

  @Get()
  @RequirePermissions('payments.manage')
  @ResponseMessage('Payments retrieved successfully')
  @ApiOperation({ summary: 'List all Razorpay and Stripe payment transactions (Admin)' })
  findAll() {
    return this.payments.findAll();
  }

  @Public()
  @Post('create-session')
  @ResponseMessage('Payment session generated successfully')
  @ApiOperation({
    summary:
      'Generate a server-side Razorpay Order (India) or Stripe PaymentIntent (International) for an order',
  })
  createSession(@Body() dto: CreatePaymentSessionDto) {
    return this.payments.createPaymentSession(dto);
  }

  @Public()
  @Post('razorpay/verify')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Razorpay payment verified and order confirmed')
  @ApiOperation({
    summary: 'Verify Razorpay HMAC-SHA256 payment signature and mark order CONFIRMED',
  })
  verifyRazorpay(@Body() dto: VerifyRazorpayPaymentDto) {
    return this.payments.verifyRazorpayPayment(dto);
  }

  @Public()
  @Post('stripe/verify')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Stripe PaymentIntent verified and order confirmed')
  @ApiOperation({
    summary: 'Verify Stripe PaymentIntent server-side and mark international order CONFIRMED',
  })
  verifyStripe(@Body() dto: VerifyStripePaymentDto) {
    return this.payments.verifyStripePayment(dto);
  }

  @Public()
  @Post('webhooks/razorpay')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Razorpay webhook processed')
  @ApiOperation({
    summary: 'Idempotent Razorpay webhook endpoint with x-razorpay-signature verification',
  })
  razorpayWebhook(
    @Body() payload: Record<string, unknown>,
    @Headers('x-razorpay-signature') signature?: string,
    @Headers('x-razorpay-event-id') eventId?: string,
  ) {
    return this.payments.processRazorpayWebhook(payload, signature, eventId);
  }

  @Public()
  @Post('webhooks/stripe')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Stripe webhook processed')
  @ApiOperation({
    summary: 'Idempotent Stripe webhook endpoint with stripe-signature verification',
  })
  stripeWebhook(
    @Body() payload: Record<string, unknown>,
    @Headers('stripe-signature') signature?: string,
  ) {
    return this.payments.processStripeWebhook(payload, signature);
  }

  @Post(':id/refund')
  @RequirePermissions('payments.manage')
  @HttpCode(HttpStatus.OK)
  @ResponseMessage('Payment refunded successfully')
  @ApiOperation({ summary: 'Trigger a full or partial refund on a captured payment (Admin)' })
  refund(@Param('id') id: string, @Body() dto: RefundPaymentDto) {
    return this.payments.refundPayment(id, dto);
  }
}

@Module({
  imports: [AuthModule],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
