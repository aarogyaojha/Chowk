import { PERMISSIONS, WILDCARD_PERMISSION } from "@chowk/shared";

export interface EffectivePermissionInput {
  rolePermissions: readonly (readonly string[])[];
  grantedPermissions: readonly string[];
  deniedPermissions: readonly string[];
}

export function computeEffectivePermissions(input: EffectivePermissionInput): string[] {
  const denied = new Set(input.deniedPermissions);
  const granted = new Set<string>();

  for (const perms of input.rolePermissions) {
    for (const perm of perms) {
      granted.add(perm);
    }
  }
  for (const perm of input.grantedPermissions) {
    granted.add(perm);
  }

  if (granted.has(WILDCARD_PERMISSION) && !denied.has(WILDCARD_PERMISSION)) {
    if (denied.size === 0) {
      return [WILDCARD_PERMISSION];
    }
    return Object.keys(PERMISSIONS)
      .filter((perm) => !denied.has(perm))
      .sort();
  }

  return [...granted].filter((perm) => perm !== WILDCARD_PERMISSION && !denied.has(perm)).sort();
}

export function hasAllPermissions(
  effectivePermissions: readonly string[],
  requiredPermissions: readonly string[],
): boolean {
  if (effectivePermissions.includes(WILDCARD_PERMISSION)) {
    return true;
  }
  const effectiveSet = new Set(effectivePermissions);
  return requiredPermissions.every((perm) => effectiveSet.has(perm));
}
