import { createParamDecorator, ExecutionContext, SetMetadata } from '@nestjs/common';
import type { Request } from 'express';
import type { JwtClaims } from '../utils/crypto.util.js';

export const IS_PUBLIC_KEY = 'isPublicRoute';
export const ROLES_KEY = 'requiredRoles';
export const PERMISSIONS_KEY = 'requiredPermissions';

/** Marks a route as publicly accessible without authentication. */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

/** Restricts a route to specific role codes (e.g. 'SUPER_ADMIN', 'CATALOG_ADMIN'). */
export const Roles = (...roles: string[]) => SetMetadata(ROLES_KEY, roles);

/** Restricts a route to users possessing all listed permission codes. */
export const RequirePermissions = (...permissions: string[]) =>
  SetMetadata(PERMISSIONS_KEY, permissions);

export interface AuthenticatedRequest extends Request {
  user?: JwtClaims;
}

/** Extracts the authenticated user claims from the request. */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): JwtClaims | undefined => {
    const req = ctx.switchToHttp().getRequest<AuthenticatedRequest>();
    return req.user;
  },
);
