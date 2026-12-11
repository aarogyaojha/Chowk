import type { RoleScope } from "../enums/index.js";

export type PermissionScope = `${RoleScope}` | "BOTH";

export interface PermissionEntry {
  readonly scope: PermissionScope;
  readonly description: string;
}

export const WILDCARD_PERMISSION = "*" as const;

export const SYSTEM_ROLE_SLUGS = {
  SUPERADMIN: "superadmin",
  SHOP_ADMIN: "shop_admin",
} as const;

export const PERMISSIONS = {
  "catalog:read": { scope: "BOTH", description: "Read shop catalog" },
  "catalog:create": { scope: "BOTH", description: "Create catalog entries" },
  "catalog:update": { scope: "BOTH", description: "Update catalog entries" },
  "catalog:delete": { scope: "BOTH", description: "Delete catalog entries" },
  "shop-profile:read": { scope: "SHOP", description: "Read shop profile" },
  "shop-profile:update": { scope: "SHOP", description: "Update shop profile" },
  "shops:read": { scope: "PLATFORM", description: "Read shops" },
  "shops:create": { scope: "PLATFORM", description: "Create shops" },
  "shops:update": { scope: "PLATFORM", description: "Update shops" },
  "shops:delete": { scope: "PLATFORM", description: "Delete shops" },
  "users:read": { scope: "BOTH", description: "Read users within actor scope" },
  "users:create": { scope: "BOTH", description: "Create users within actor scope" },
  "users:update": { scope: "BOTH", description: "Update users within actor scope" },
  "users:delete": { scope: "BOTH", description: "Delete users within actor scope" },
  "users:assign-roles": { scope: "BOTH", description: "Assign roles to users within actor scope" },
  "users:assign-permissions": {
    scope: "BOTH",
    description: "Assign direct permissions to users within actor scope",
  },
  "users:approve": { scope: "PLATFORM", description: "Approve or reject self-registered users" },
  "roles:read": { scope: "PLATFORM", description: "Read roles" },
  "roles:create": { scope: "PLATFORM", description: "Create roles" },
  "roles:update": { scope: "PLATFORM", description: "Update roles" },
  "roles:delete": { scope: "PLATFORM", description: "Delete roles" },
  "settings:read": { scope: "PLATFORM", description: "Read platform settings" },
  "settings:update": { scope: "PLATFORM", description: "Update platform settings" },
  "ads:read": { scope: "PLATFORM", description: "Read advertisements" },
  "ads:create": { scope: "PLATFORM", description: "Create advertisements" },
  "ads:update": { scope: "PLATFORM", description: "Update advertisements" },
  "ads:delete": { scope: "PLATFORM", description: "Delete advertisements" },
  "tracking:read": { scope: "BOTH", description: "Read tracking workflows and jobs" },
  "tracking:create": { scope: "BOTH", description: "Create tracking jobs" },
  "tracking:update": { scope: "BOTH", description: "Update tracking workflows and jobs" },
  "tracking:delete": { scope: "BOTH", description: "Delete tracking jobs" },
} as const satisfies Record<string, PermissionEntry>;

export type PermissionKey = keyof typeof PERMISSIONS;

export function isValidPermission(key: string): key is PermissionKey {
  return Object.prototype.hasOwnProperty.call(PERMISSIONS, key);
}

export function getPermissionScope(key: string): PermissionScope | undefined {
  if (!isValidPermission(key)) return undefined;
  return PERMISSIONS[key].scope;
}

export function isPermissionAllowedForScope(key: string, scope: `${RoleScope}`): boolean {
  const permScope = getPermissionScope(key);
  if (!permScope) return false;
  return permScope === "BOTH" || permScope === scope;
}
