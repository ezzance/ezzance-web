import {
  Body,
  Controller,
  Delete,
  Get,
  Injectable,
  Module,
  NotFoundException,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { ApiOperation, ApiProperty, ApiPropertyOptional, ApiTags } from '@nestjs/swagger';
import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';
import { AuthModule } from '../auth/auth.module.js';
import {
  CurrentUser,
  RequirePermissions,
} from '../common/decorators/auth.decorators.js';
import { ResponseMessage } from '../common/decorators/response-message.decorator.js';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard.js';
import type { JwtClaims } from '../common/utils/crypto.util.js';
import { PrismaService } from '../prisma/prisma.service.js';

export class CreateAddressDto {
  @ApiPropertyOptional({ example: 'Primary Residence (India)' })
  @IsOptional()
  @IsString()
  @MaxLength(80)
  label?: string;

  @ApiProperty({ example: 'Aarav Mehta' })
  @IsString()
  @MaxLength(120)
  fullName!: string;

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
  @MaxLength(200)
  line2?: string;

  @ApiProperty({ example: 'Mumbai' })
  @IsString()
  @MaxLength(100)
  city!: string;

  @ApiPropertyOptional({ example: 'Maharashtra' })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  state?: string;

  @ApiProperty({ example: '400050' })
  @IsString()
  @MaxLength(20)
  postalCode!: string;

  @ApiProperty({ example: 'IN' })
  @IsString()
  @MaxLength(4)
  countryCode!: string;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  isDefault?: boolean;
}

@Injectable()
export class CustomersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.customer.findMany({
      where: { deletedAt: null },
      include: {
        preferredCountry: true,
        addresses: { include: { country: true } },
        _count: { select: { orders: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getCustomerForUser(userId: string) {
    const customer = await this.prisma.customer.findUnique({
      where: { userId },
      include: {
        preferredCountry: { include: { currency: true } },
        addresses: { include: { country: true }, orderBy: { isDefault: 'desc' } },
      },
    });
    if (!customer) {
      throw new NotFoundException('Customer profile not found for this account.');
    }
    return customer;
  }

  async addAddress(userId: string, dto: CreateAddressDto) {
    const customer = await this.getCustomerForUser(userId);
    const country = await this.prisma.country.findUnique({
      where: { code: dto.countryCode.toUpperCase() },
    });
    if (!country) {
      throw new NotFoundException(`Country ${dto.countryCode} is not supported.`);
    }

    if (dto.isDefault) {
      await this.prisma.address.updateMany({
        where: { customerId: customer.id },
        data: { isDefault: false },
      });
    }

    return this.prisma.address.create({
      data: {
        customerId: customer.id,
        countryId: country.id,
        label: dto.label,
        fullName: dto.fullName,
        phone: dto.phone,
        line1: dto.line1,
        line2: dto.line2,
        city: dto.city,
        state: dto.state,
        postalCode: dto.postalCode,
        isDefault: dto.isDefault ?? false,
      },
      include: { country: true },
    });
  }

  async removeAddress(userId: string, addressId: string) {
    const customer = await this.getCustomerForUser(userId);
    const addr = await this.prisma.address.findFirst({
      where: { id: addressId, customerId: customer.id },
    });
    if (!addr) throw new NotFoundException('Address not found.');
    await this.prisma.address.delete({ where: { id: addressId } });
    return { deleted: true };
  }
}

@ApiTags('Customers')
@UseGuards(JwtAuthGuard)
@Controller('customers')
export class CustomersController {
  constructor(private readonly customers: CustomersService) {}

  @Get()
  @RequirePermissions('customers.manage')
  @ResponseMessage('Customers retrieved successfully')
  @ApiOperation({ summary: 'List all customer profiles (Admin)' })
  findAll() {
    return this.customers.findAll();
  }

  @Get('me')
  @ResponseMessage('Customer profile retrieved')
  @ApiOperation({ summary: 'Get authenticated customer profile and addresses' })
  me(@CurrentUser() user: JwtClaims) {
    return this.customers.getCustomerForUser(user.sub);
  }

  @Post('me/addresses')
  @ResponseMessage('Address added successfully')
  @ApiOperation({ summary: 'Add a delivery address to the authenticated customer' })
  addAddress(@CurrentUser() user: JwtClaims, @Body() dto: CreateAddressDto) {
    return this.customers.addAddress(user.sub, dto);
  }

  @Delete('me/addresses/:id')
  @ResponseMessage('Address removed successfully')
  @ApiOperation({ summary: 'Delete a saved customer address' })
  removeAddress(@CurrentUser() user: JwtClaims, @Param('id') id: string) {
    return this.customers.removeAddress(user.sub, id);
  }
}

@Module({
  imports: [AuthModule],
  controllers: [CustomersController],
  providers: [CustomersService],
  exports: [CustomersService],
})
export class CustomersModule {}
