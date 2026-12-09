import { SetMetadata } from "@nestjs/common";
import type { PermissionKey } from "@chowk/shared";

export const PERMISSIONS_KEY = "requiredPermissions";
export const RequirePermissions = (
  ...permissions: PermissionKey[]
): MethodDecorator & ClassDecorator => SetMetadata(PERMISSIONS_KEY, permissions);
