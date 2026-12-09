import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './auth/auth.module.js';
import { CategoriesModule } from './categories/categories.module.js';
import {
  InventoryModule,
  PricingModule,
  ProductVariantsModule,
} from './catalog/catalog-ops.module.js';
import { CartModule, CheckoutModule } from './checkout/checkout.module.js';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter.js';
import { ResponseInterceptor } from './common/interceptors/response.interceptor.js';
import { validateEnv } from './config/env.js';
import { CountriesModule, CurrenciesModule } from './countries/countries.module.js';
import { CustomersModule } from './customers/customers.module.js';
import { HealthController } from './health/health.controller.js';
import { HealthService } from './health/health.service.js';
import {
  AnalyticsModule,
  CmsModule,
  SettingsModule,
} from './operations/operations.module.js';
import { OrdersModule } from './orders/orders.module.js';
import { PaymentsModule } from './payments/payments.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { ProductsModule } from './products/products.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['.env', '../../.env'],
      validate: validateEnv,
    }),
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 100 }]),
    PrismaModule,
    // Phase 3 Core Domain Modules
    AuthModule,
    UsersModule,
    CustomersModule,
    CurrenciesModule,
    CountriesModule,
    CategoriesModule,
    ProductsModule,
    ProductVariantsModule,
    PricingModule,
    InventoryModule,
    // Phase 5 Commerce, Payments, Webhooks, Orders & Operations Modules
    CartModule,
    CheckoutModule,
    OrdersModule,
    PaymentsModule,
    AnalyticsModule,
    CmsModule,
    SettingsModule,
  ],
  controllers: [HealthController],
  providers: [
    HealthService,
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_FILTER, useClass: AllExceptionsFilter },
    { provide: APP_INTERCEPTOR, useClass: ResponseInterceptor },
  ],
})
export class AppModule {}
