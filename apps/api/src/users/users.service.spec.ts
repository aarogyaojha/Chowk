import { Types } from "mongoose";
import { RoleScope, UserStatus, WILDCARD_PERMISSION } from "@chowk/shared";
import type { AuthenticatedUser } from "../auth/auth.types";
import { AppException } from "../common/app-exception";
import { assertSameShopOrPlatform, resolveScopedShopId } from "../common/helpers/scope.helper";
import type { RoleDocument } from "../roles/role.schema";
import { UsersService } from "./users.service";

function makeActor(overrides: Partial<AuthenticatedUser> = {}): AuthenticatedUser {
  return {
    id: new Types.ObjectId().toString(),
    email: "actor@chowk.local",
    phone: null,
    name: "Actor",
    status: UserStatus.ACTIVE,
    shopId: null,
    roleIds: [],
    roleSlugs: [],
    grantedPermissions: [],
    deniedPermissions: [],
    effectivePermissions: [],
    lastLoginAt: null,
    createdAt: new Date(),
    updatedAt: new Date(),
    jti: "jti-1",
    ...overrides,
  };
}

describe("Scope helpers and escalation prevention", () => {
  it("resolveScopedShopId forces shopId from shop-scoped actor", () => {
    const shopId = new Types.ObjectId().toString();
    const otherShopId = new Types.ObjectId().toString();
    const shopActor = makeActor({ shopId });

    expect(resolveScopedShopId(shopActor, otherShopId)).toBe(shopId);
    expect(resolveScopedShopId(shopActor, null)).toBe(shopId);

    const platformActor = makeActor({ shopId: null });
    expect(resolveScopedShopId(platformActor, otherShopId)).toBe(otherShopId);
    expect(resolveScopedShopId(platformActor, null)).toBeNull();
  });

  it("assertSameShopOrPlatform blocks cross-tenant access", () => {
    const shopA = new Types.ObjectId().toString();
    const shopB = new Types.ObjectId().toString();
    const shopActor = makeActor({ shopId: shopA });

    expect(() => assertSameShopOrPlatform(shopActor, shopA)).not.toThrow();
    expect(() => assertSameShopOrPlatform(shopActor, shopB)).toThrow(AppException);
    expect(() => assertSameShopOrPlatform(shopActor, null)).toThrow(AppException);

    const platformActor = makeActor({ shopId: null });
    expect(() => assertSameShopOrPlatform(platformActor, shopB)).not.toThrow();
  });

  it("assertCanAssign blocks privilege escalation", () => {
    const service = new UsersService(
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
      {} as never,
    );

    const limitedActor = makeActor({
      shopId: new Types.ObjectId().toString(),
      effectivePermissions: ["users:read", "users:assign-roles"],
    });

    const allowedRole = {
      _id: new Types.ObjectId(),
      scope: RoleScope.SHOP,
      permissions: ["users:read"],
    } as unknown as RoleDocument;

    const escalatedRole = {
      _id: new Types.ObjectId(),
      scope: RoleScope.SHOP,
      permissions: ["users:read", "users:delete"],
    } as unknown as RoleDocument;

    expect(() => service.assertCanAssign(limitedActor, [allowedRole], [])).not.toThrow();
    expect(() => service.assertCanAssign(limitedActor, [escalatedRole], [])).toThrow(AppException);
    expect(() => service.assertCanAssign(limitedActor, [], ["users:delete"])).toThrow(AppException);

    const superadmin = makeActor({ effectivePermissions: [WILDCARD_PERMISSION] });
    expect(() =>
      service.assertCanAssign(superadmin, [escalatedRole], ["users:delete"]),
    ).not.toThrow();
  });
});
