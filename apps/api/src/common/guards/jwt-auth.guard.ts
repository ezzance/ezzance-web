import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import type { Env } from '../../config/env.js';
import {
  type AuthenticatedRequest,
  IS_PUBLIC_KEY,
  PERMISSIONS_KEY,
  ROLES_KEY,
} from '../decorators/auth.decorators.js';
import { parseCookieHeader, verifyJwt } from '../utils/crypto.util.js';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly config: ConfigService<Env, true>,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) return true;

    const req = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const token = this.extractToken(req);
    if (!token) {
      throw new UnauthorizedException('Authentication required. Please log in.');
    }

    const secret =
      this.config.get('JWT_SECRET', { infer: true }) || 'ezzance-dev-fallback-secret';
    const claims = verifyJwt(token, secret);
    if (!claims || claims.type !== 'access') {
      throw new UnauthorizedException('Invalid or expired access token.');
    }

    req.user = claims;

    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (requiredRoles?.length && !requiredRoles.includes(claims.role)) {
      throw new ForbiddenException('You are not authorized to perform this action.');
    }

    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (requiredPermissions?.length && claims.role !== 'SUPER_ADMIN') {
      const hasAll = requiredPermissions.every((p) => claims.permissions.includes(p));
      if (!hasAll) {
        throw new ForbiddenException('Insufficient permissions for this operation.');
      }
    }

    return true;
  }

  private extractToken(req: AuthenticatedRequest): string | undefined {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      return authHeader.slice(7).trim();
    }
    const cookies = parseCookieHeader(req.headers.cookie);
    return cookies.access_token;
  }
}
