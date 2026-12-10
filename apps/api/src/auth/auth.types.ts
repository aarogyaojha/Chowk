import type { UserStatus } from "@chowk/shared";

export interface JwtAccessPayload {
  sub: string;
  shopId: string | null;
  jti: string;
}

export interface AuthenticatedUser {
  id: string;
  email: string;
  phone: string | null;
  name: string;
  status: UserStatus;
  shopId: string | null;
  roleIds: string[];
  roleSlugs: string[];
  grantedPermissions: string[];
  deniedPermissions: string[];
  effectivePermissions: string[];
  phoneVerifiedAt?: Date | null;
  lastLoginAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  jti: string;
}
