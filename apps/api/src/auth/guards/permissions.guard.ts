import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import type { Request } from "express";
import { AppException } from "../../common/app-exception";
import { hasAllPermissions } from "../../permissions/effective-permissions";
import type { AuthenticatedUser } from "../auth.types";
import { PERMISSIONS_KEY } from "../decorators/require-permissions.decorator";

@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredPermissions = this.reflector.getAllAndOverride<string[]>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredPermissions || requiredPermissions.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    if (!request.user) {
      throw new AppException("AUTH_UNAUTHENTICATED");
    }

    if (!hasAllPermissions(request.user.effectivePermissions, requiredPermissions)) {
      throw new AppException("AUTH_FORBIDDEN");
    }

    return true;
  }
}
