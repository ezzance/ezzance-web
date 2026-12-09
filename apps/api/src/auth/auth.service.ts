import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Env } from '../config/env.js';
import { PrismaService } from '../prisma/prisma.service.js';
import {
  hashPassword,
  sha256Hex,
  signJwt,
  verifyJwt,
  verifyPassword,
} from '../common/utils/crypto.util.js';
import type { LoginDto, RegisterCustomerDto } from './dto/auth.dto.js';

const ACCESS_TTL_SECONDS = 15 * 60; // 15 minutes
const REFRESH_TTL_SECONDS = 7 * 24 * 60 * 60; // 7 days

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  async registerCustomer(dto: RegisterCustomerDto) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
    }

    const customerRole = await this.prisma.role.findUniqueOrThrow({
      where: { code: 'CUSTOMER' },
    });

    const preferredCountry = dto.preferredCountryCode
      ? await this.prisma.country.findUnique({
          where: { code: dto.preferredCountryCode.toUpperCase() },
        })
      : await this.prisma.country.findFirst({ where: { isDefault: true } });

    const passwordHash = hashPassword(dto.password);

    const user = await this.prisma.$transaction(async (tx) => {
      const createdUser = await tx.user.create({
        data: {
          email,
          passwordHash,
          firstName: dto.firstName.trim(),
          lastName: dto.lastName.trim(),
          phone: dto.phone?.trim(),
          roleId: customerRole.id,
        },
        include: {
          role: { include: { permissions: { include: { permission: true } } } },
        },
      });

      await tx.customer.create({
        data: {
          userId: createdUser.id,
          email,
          firstName: createdUser.firstName,
          lastName: createdUser.lastName,
          phone: createdUser.phone,
          preferredCountryId: preferredCountry?.id,
        },
      });

      return createdUser;
    });

    return this.issueTokensForUser(user);
  }

  async login(dto: LoginDto, requireAdmin = false) {
    const email = dto.email.trim().toLowerCase();
    const user = await this.prisma.user.findUnique({
      where: { email },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
      },
    });

    if (!user || user.deletedAt || !verifyPassword(dto.password, user.passwordHash)) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    if (user.status !== 'ACTIVE') {
      throw new ForbiddenException('Your account is currently suspended.');
    }

    if (requireAdmin && user.role.code === 'CUSTOMER') {
      throw new ForbiddenException('Customer accounts cannot access the admin dashboard.');
    }

    return this.issueTokensForUser(user);
  }

  async refresh(refreshToken?: string) {
    if (!refreshToken) {
      throw new UnauthorizedException('Missing refresh token.');
    }
    const refreshSecret =
      this.config.get('JWT_REFRESH_SECRET', { infer: true }) ||
      'ezzance-dev-refresh-fallback-secret';
    const claims = verifyJwt(refreshToken, refreshSecret);
    if (!claims || claims.type !== 'refresh') {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: claims.sub },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
      },
    });

    if (
      !user ||
      user.deletedAt ||
      !user.refreshTokenHash ||
      user.refreshTokenHash !== sha256Hex(refreshToken)
    ) {
      throw new UnauthorizedException('Refresh session is no longer valid.');
    }

    return this.issueTokensForUser(user);
  }

  async logout(userId?: string) {
    if (userId) {
      await this.prisma.user
        .update({
          where: { id: userId },
          data: { refreshTokenHash: null },
        })
        .catch(() => null);
    }
    return { loggedOut: true };
  }

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        role: { include: { permissions: { include: { permission: true } } } },
        customer: {
          include: {
            preferredCountry: { include: { currency: true } },
            addresses: { include: { country: true } },
          },
        },
      },
    });
    if (!user) throw new UnauthorizedException('User profile not found.');

    return {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone,
      role: user.role.code,
      permissions: user.role.permissions.map((rp) => rp.permission.code),
      customer: user.customer,
    };
  }

  private async issueTokensForUser(user: {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: {
      code: string;
      permissions: Array<{ permission: { code: string } }>;
    };
  }) {
    const permissions = user.role.permissions.map((rp) => rp.permission.code);
    const accessSecret =
      this.config.get('JWT_SECRET', { infer: true }) || 'ezzance-dev-fallback-secret';
    const refreshSecret =
      this.config.get('JWT_REFRESH_SECRET', { infer: true }) ||
      'ezzance-dev-refresh-fallback-secret';

    const accessToken = signJwt(
      {
        sub: user.id,
        email: user.email,
        role: user.role.code,
        permissions,
        type: 'access',
      },
      accessSecret,
      ACCESS_TTL_SECONDS,
    );

    const refreshToken = signJwt(
      {
        sub: user.id,
        email: user.email,
        role: user.role.code,
        permissions,
        type: 'refresh',
      },
      refreshSecret,
      REFRESH_TTL_SECONDS,
    );

    await this.prisma.user.update({
      where: { id: user.id },
      data: {
        refreshTokenHash: sha256Hex(refreshToken),
        lastLoginAt: new Date(),
      },
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role.code,
        permissions,
      },
      accessToken,
      refreshToken,
    };
  }
}
