import { PERMISSIONS, WILDCARD_PERMISSION } from "@chowk/shared";
import { computeEffectivePermissions, hasAllPermissions } from "./effective-permissions";

describe("computeEffectivePermissions", () => {
  it("computes union of role permissions and granted permissions", () => {
    const result = computeEffectivePermissions({
      rolePermissions: [["users:read", "users:create"], ["users:update"]],
      grantedPermissions: ["users:delete"],
      deniedPermissions: [],
    });
    expect(result).toEqual(["users:create", "users:delete", "users:read", "users:update"]);
  });

  it("ensures deny wins over role and granted permissions", () => {
    const result = computeEffectivePermissions({
      rolePermissions: [["users:read", "users:create"]],
      grantedPermissions: ["users:delete"],
      deniedPermissions: ["users:create", "users:delete"],
    });
    expect(result).toEqual(["users:read"]);
  });

  it("returns wildcard when role has * and no denies exist", () => {
    const result = computeEffectivePermissions({
      rolePermissions: [[WILDCARD_PERMISSION]],
      grantedPermissions: [],
      deniedPermissions: [],
    });
    expect(result).toEqual([WILDCARD_PERMISSION]);
  });

  it("applies deny even when role has wildcard *", () => {
    const result = computeEffectivePermissions({
      rolePermissions: [[WILDCARD_PERMISSION]],
      grantedPermissions: [],
      deniedPermissions: ["shops:delete"],
    });
    expect(result).not.toContain(WILDCARD_PERMISSION);
    expect(result).not.toContain("shops:delete");
    expect(result.length).toBe(Object.keys(PERMISSIONS).length - 1);
  });

  it("checks required permissions with hasAllPermissions", () => {
    expect(hasAllPermissions([WILDCARD_PERMISSION], ["shops:delete", "users:read"])).toBe(true);
    expect(hasAllPermissions(["users:read", "users:create"], ["users:read"])).toBe(true);
    expect(hasAllPermissions(["users:read"], ["users:read", "users:create"])).toBe(false);
  });
});
