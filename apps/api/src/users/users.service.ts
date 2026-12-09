import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';
import { PrismaService } from '../prisma/prisma.service.js';
import { hashPassword } from '../common/utils/crypto.util.js';

export class CreateAdminUserDto {
  @ApiProperty({ example: 'catalog@ezzance.com' })
  @IsEmail()
  email!: string;

  @ApiProperty({ example: 'CatalogAdmin@2026', minLength: 8 })
  @IsString()
  @MinLength(8)
  password!: string;

  @ApiProperty({ example: 'Atelier' })
  @IsString()
  @MaxLength(80)
  firstName!: string;

  @ApiProperty({ example: 'Manager' })
  @IsString()
  @MaxLength(80)
  lastName!: string;

  @ApiProperty({ example: 'CATALOG_ADMIN' })
  @IsString()
  roleCode!: string;

  @ApiPropertyOptional({ example: '+91 98765 00000' })
  @IsOptional()
  @IsString()
  phone?: string;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllUsers() {
    const users = await this.prisma.user.findMany({
      where: { deletedAt: null },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });

    return users.map((u) => ({
      id: u.id,
      email: u.email,
      firstName: u.firstName,
      lastName: u.lastName,
      phone: u.phone,
      status: u.status,
      role: u.role.code,
      roleName: u.role.name,
      permissions: u.role.permissions.map((rp) => rp.permission.code),
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
    }));
  }

  async findAllRoles() {
    const roles = await this.prisma.role.findMany({
      include: { permissions: { include: { permission: true } } },
      orderBy: { code: 'asc' },
    });

    return roles.map((r) => ({
      id: r.id,
      code: r.code,
      name: r.name,
      description: r.description,
      isSystem: r.isSystem,
      permissions: r.permissions.map((rp) => rp.permission.code),
    }));
  }

  async createAdminUser(dto: CreateAdminUserDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('A user with this email already exists.');
    }

    const role = await this.prisma.role.findUnique({
      where: { code: dto.roleCode },
    });
    if (!role) {
      throw new NotFoundException(`Role ${dto.roleCode} not found.`);
    }

    const created = await this.prisma.user.create({
      data: {
        email,
        passwordHash: hashPassword(dto.password),
        firstName: dto.firstName.trim(),
        lastName: dto.lastName.trim(),
        phone: dto.phone?.trim(),
        roleId: role.id,
      },
      include: { role: true },
    });

    return {
      id: created.id,
      email: created.email,
      firstName: created.firstName,
      lastName: created.lastName,
      role: created.role.code,
      status: created.status,
    };
  }
}
