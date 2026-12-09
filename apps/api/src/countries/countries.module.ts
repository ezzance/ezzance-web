import {
  Controller,
  Get,
  Headers,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Query,
} from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Public } from '../common/decorators/auth.decorators.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CurrenciesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.currency.findMany({
      where: { isActive: true },
      orderBy: { code: 'asc' },
    });
  }
}

@ApiTags('Currencies')
@Controller('currencies')
export class CurrenciesController {
  constructor(private readonly currencies: CurrenciesService) {}

  @Public()
  @Get()
  @ResponseMessage('Currencies retrieved successfully')
  @ApiOperation({ summary: 'List all active supported currencies' })
  findAll() {
    return this.currencies.findAll();
  }
}

@Module({
  controllers: [CurrenciesController],
  providers: [CurrenciesService],
  exports: [CurrenciesService],
})
export class CurrenciesModule {}

@Injectable()
export class CountriesService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.country.findMany({
      where: { isActive: true },
      include: { currency: true },
      orderBy: { sortOrder: 'asc' },
    });
  }

  async findByCode(code: string) {
    const country = await this.prisma.country.findUnique({
      where: { code: code.toUpperCase() },
      include: { currency: true },
    });
    if (!country) {
      throw new NotFoundException(`Country ${code} not found.`);
    }
    return country;
  }
}

@ApiTags('Countries')
@Controller('countries')
export class CountriesController {
  constructor(private readonly countries: CountriesService) {}

  @Public()
  @Get()
  @ResponseMessage('Countries retrieved successfully')
  @ApiOperation({
    summary:
      'List all active markets with currency, payment gateway (Razorpay vs Stripe), and shipping thresholds',
  })
  findAll() {
    return this.countries.findAll();
  }

  @Public()
  @Get('detect/location')
  @ResponseMessage('Visitor country detected')
  @ApiOperation({
    summary:
      'Auto-detect visitor country, currency, and payment gateway (Razorpay for IN, Stripe outside IN)',
  })
  async detectLocation(
    @Headers('cf-ipcountry') cfCountry?: string,
    @Headers('x-vercel-ip-country') vercelCountry?: string,
    @Headers('x-country-code') headerCountry?: string,
    @Query('hint') hint?: string,
  ) {
    const candidate = (
      hint ||
      headerCountry ||
      cfCountry ||
      vercelCountry ||
      'IN'
    )
      .trim()
      .toUpperCase();

    const matched =
      (await this.prismaCountryOrDefault(candidate)) ??
      (await this.countries.findByCode('IN'));

    return {
      detectedCountryCode: matched.code,
      countryName: matched.name,
      currencyCode: matched.currencyCode,
      paymentGateway: matched.paymentGateway,
      isRazorpayEligible: matched.code === 'IN',
      isStripeEligible: matched.code !== 'IN',
    };
  }

  private async prismaCountryOrDefault(code: string) {
    try {
      return await this.countries.findByCode(code);
    } catch {
      return null;
    }
  }

  @Public()
  @Get(':code')
  @ResponseMessage('Country retrieved successfully')
  @ApiOperation({ summary: 'Get a single country configuration by ISO code (e.g. IN, AE, QA)' })
  findOne(@Param('code') code: string) {
    return this.countries.findByCode(code);
  }
}

@Module({
  controllers: [CountriesController],
  providers: [CountriesService],
  exports: [CountriesService],
})
export class CountriesModule {}
