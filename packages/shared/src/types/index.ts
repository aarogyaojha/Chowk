import type { LANGUAGES } from "../constants/index.js";
import type { PermissionScope } from "../constants/permissions.js";
import type { RoleScope, UserStatus } from "../enums/index.js";
import type { ErrorCode } from "../errors/index.js";
export type I18nText = Record<(typeof LANGUAGES)[number], string>;
export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}
export interface ApiErrorDetail {
  field: string;
  message: string;
}
export interface ApiErrorBody {
  code: ErrorCode;
  message: string;
  details?: ApiErrorDetail[];
  requestId: string;
}
export type ApiResponse<T> = ApiSuccess<T> | { success: false; error: ApiErrorBody };

export interface PermissionDto {
  key: string;
  scope: PermissionScope;
  description: string;
}

export interface RoleDto {
  id: string;
  name: string;
  slug: string;
  description: string;
  scope: `${RoleScope}`;
  permissions: string[];
  isSystem: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface UserDto {
  id: string;
  email: string;
  phone: string | null;
  name: string;
  status: `${UserStatus}`;
  shopId: string | null;
  roleIds: string[];
  grantedPermissions: string[];
  deniedPermissions: string[];
  lastLoginAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AuthMeDto {
  user: UserDto;
  effectivePermissions: string[];
}

export interface AuthLoginDto {
  accessToken: string;
  user: UserDto;
  effectivePermissions: string[];
}

export interface AuthRefreshDto {
  accessToken: string;
}
