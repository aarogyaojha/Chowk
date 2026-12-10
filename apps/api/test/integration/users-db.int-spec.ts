import type { NestExpressApplication } from "@nestjs/platform-express";
import { getConnectionToken } from "@nestjs/mongoose";
import { Types, type Connection } from "mongoose";
import { PERMISSIONS, RoleScope, SYSTEM_ROLE_SLUGS, UserStatus } from "@chowk/shared";
import type { AuthenticatedUser } from "../../src/auth/auth.types";
import { AppException } from "../../src/common/app-exception";
import { UsersService } from "../../src/users/users.service";
import { createTestApp } from "../helpers/create-test-app";
import { buildUserPayload } from "../helpers/factories";

jest.setTimeout(30_000);

describe("Users DB constraints & indexes (integration)", () => {
  let app: NestExpressApplication;
  let connection: Connection;
  let usersService: UsersService;
  let superActor: AuthenticatedUser;

  beforeAll(async () => {
    const ctx = await createTestApp();
    app = ctx.app;
    connection = app.get<Connection>(getConnectionToken());
    usersService = app.get(UsersService);

    await Promise.all(Object.values(connection.models).map((model) => model.ensureIndexes()));

    const superadmin = await connection.collection("users").findOne({});
    superActor = {
      id: superadmin!._id.toString(),
      email: String(superadmin!.email),
      phone: null,
      name: String(superadmin!.name ?? "Superadmin"),
      status: UserStatus.ACTIVE,
      shopId: null,
      roleIds: (superadmin!.roleIds as unknown[]).map(String),
      roleSlugs: ["superadmin"],
      grantedPermissions: [],
      deniedPermissions: [],
      effectivePermissions: Object.keys(PERMISSIONS),
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      jti: "int-test-jti",
    };
  });

  afterAll(async () => {
    await app.close();
  });

  it("creates TTL and unique indexes on users, roles, and refreshTokens", async () => {
    const userIndexes = (await connection.collection("users").indexes()) as Array<{
      key: Record<string, number>;
      unique?: boolean;
      sparse?: boolean;
      partialFilterExpression?: Record<string, unknown>;
    }>;
    const roleIndexes = (await connection.collection("roles").indexes()) as Array<{
      key: Record<string, number>;
      unique?: boolean;
    }>;
    const refreshIndexes = (await connection.collection("refreshTokens").indexes()) as Array<{
      key: Record<string, number>;
      unique?: boolean;
      expireAfterSeconds?: number;
    }>;

    expect(userIndexes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          key: { email: 1 },
          unique: true,
          partialFilterExpression: { deletedAt: { $type: "null" } },
        }),
        expect.objectContaining({
          key: { phone: 1 },
          unique: true,
          partialFilterExpression: { deletedAt: { $type: "null" }, phone: { $type: "string" } },
        }),
      ]),
    );
    expect(roleIndexes).toEqual(
      expect.arrayContaining([expect.objectContaining({ key: { slug: 1 }, unique: true })]),
    );
    expect(refreshIndexes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ key: { tokenHash: 1 }, unique: true }),
        expect.objectContaining({ key: { expiresAt: 1 }, expireAfterSeconds: 0 }),
      ]),
    );
  });

  it("returns USER_EMAIL_TAKEN and USER_PHONE_TAKEN on duplicate email or phone", async () => {
    const phone = "+9779801111111";
    const payload = buildUserPayload({ phone });
    await usersService.create(payload, superActor, "req-int-1");

    await expect(
      usersService.create(buildUserPayload({ email: payload.email }), superActor, "req-int-2"),
    ).rejects.toMatchObject({
      errorCode: "USER_EMAIL_TAKEN",
    });

    await expect(
      usersService.create(buildUserPayload({ phone }), superActor, "req-int-3"),
    ).rejects.toMatchObject({
      errorCode: "USER_PHONE_TAKEN",
    });
  });

  it("gives exactly one success and one USER_EMAIL_TAKEN on two concurrent creates with the same email", async () => {
    const sharedEmail = "concurrent-race@chowk.test";
    const results = await Promise.allSettled([
      usersService.create(buildUserPayload({ email: sharedEmail }), superActor, "req-race-1"),
      usersService.create(buildUserPayload({ email: sharedEmail }), superActor, "req-race-2"),
    ]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");

    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    const err = rejected[0]!.reason;
    expect(err).toBeInstanceOf(AppException);
    expect((err as AppException).errorCode).toBe("USER_EMAIL_TAKEN");
  });

  it("clears phoneVerifiedAt when a user's phone changes", async () => {
    const user = await usersService.create(
      buildUserPayload({ phone: "+9779801111122" }),
      superActor,
      "req-phone-create",
    );
    await connection
      .collection("users")
      .updateOne({ _id: new Types.ObjectId(user.id) }, { $set: { phoneVerifiedAt: new Date() } });
    await usersService.update(user.id, { phone: "+9779801111123" }, superActor, "req-phone-update");
    const stored = await connection.collection("users").findOne({ email: user.email });
    expect(stored?.phoneVerifiedAt).toBeNull();
  });

  it("allows creating a user with the same email and phone after soft delete", async () => {
    const email = "reuse-after-delete@chowk.test";
    const phone = "+9779802222201";
    const first = await usersService.create(
      buildUserPayload({ email, phone }),
      superActor,
      "req-reuse-1",
    );
    await usersService.remove(first.id, superActor, "req-reuse-del");

    const second = await usersService.create(
      buildUserPayload({ email, phone }),
      superActor,
      "req-reuse-2",
    );
    expect(second.id).not.toBe(first.id);
    expect(second.email).toBe(email);
    expect(second.phone).toBe(phone);
  });

  it("allows multiple active users without a phone number", async () => {
    const first = await usersService.create(
      buildUserPayload({ email: "no-phone-1@chowk.test" }),
      superActor,
      "req-nophone-1",
    );
    const second = await usersService.create(
      buildUserPayload({ email: "no-phone-2@chowk.test" }),
      superActor,
      "req-nophone-2",
    );
    expect(first.phone).toBeNull();
    expect(second.phone).toBeNull();
  });

  it("gives exactly one success and one USER_NOT_PENDING on concurrent approves with winning roles and shopId", async () => {
    const shopAdminRole = await connection
      .collection("roles")
      .findOne({ slug: SYSTEM_ROLE_SLUGS.SHOP_ADMIN, scope: RoleScope.SHOP });
    const altRoleRes = await connection.collection("roles").insertOne({
      name: "Concurrent Alt Shop Role",
      slug: "concurrent-alt-shop-role",
      scope: RoleScope.SHOP,
      permissions: ["users:read"],
      isSystem: false,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    const pending = await usersService.create(
      buildUserPayload({ email: "concurrent-approve@chowk.test", status: UserStatus.PENDING }),
      superActor,
      "req-conc-create",
    );
    const shopIdA = new Types.ObjectId();
    const shopIdB = new Types.ObjectId();
    const shopBase = (slug: string, _id: Types.ObjectId) => ({
      _id,
      slug,
      name: { en: slug, ne: "पसल" },
      templateType: "TRACKING",
      businessType: "GARAGE",
      status: "ACTIVE",
      deletedAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
    await connection
      .collection("shops")
      .insertMany([shopBase("concurrent-shop-a", shopIdA), shopBase("concurrent-shop-b", shopIdB)]);
    const roleIdA = shopAdminRole!._id.toString();
    const roleIdB = altRoleRes.insertedId.toString();

    const results = await Promise.allSettled([
      usersService.approve(
        pending.id,
        { shopId: shopIdA.toString(), roleIds: [roleIdA] },
        superActor,
        "req-conc-a",
      ),
      usersService.approve(
        pending.id,
        { shopId: shopIdB.toString(), roleIds: [roleIdB] },
        superActor,
        "req-conc-b",
      ),
    ]);

    const fulfilled = results.filter((r) => r.status === "fulfilled");
    const rejected = results.filter((r) => r.status === "rejected");
    expect(fulfilled).toHaveLength(1);
    expect(rejected).toHaveLength(1);
    expect(rejected[0]!.reason).toBeInstanceOf(AppException);
    expect((rejected[0]!.reason as AppException).errorCode).toBe("USER_NOT_PENDING");

    const winner = (
      fulfilled[0] as PromiseFulfilledResult<{ shopId: string | null; roleIds: string[] }>
    ).value;
    const finalUser = await usersService.findOne(pending.id, superActor);
    expect(finalUser.status).toBe(UserStatus.ACTIVE);
    expect(finalUser.shopId).toBe(winner.shopId);
    expect(finalUser.roleIds).toEqual(winner.roleIds);
  });

  it("returns USER_NOT_PENDING when approving an ACTIVE user", async () => {
    const active = await usersService.create(
      buildUserPayload({ email: "approve-active@chowk.test", status: UserStatus.ACTIVE }),
      superActor,
      "req-app-active",
    );
    await expect(
      usersService.approve(
        active.id,
        { shopId: new Types.ObjectId().toString() },
        superActor,
        "req-app-active-2",
      ),
    ).rejects.toMatchObject({ errorCode: "USER_NOT_PENDING" });
  });

  it("returns USER_NOT_PENDING when rejecting a non-pending user", async () => {
    const active = await usersService.create(
      buildUserPayload({ email: "reject-active@chowk.test", status: UserStatus.ACTIVE }),
      superActor,
      "req-rej-active",
    );
    await expect(
      usersService.reject(active.id, "Not pending", superActor, "req-rej-active-2"),
    ).rejects.toMatchObject({ errorCode: "USER_NOT_PENDING" });
  });

  it("returns USER_NOT_FOUND when approving a rejected (soft-deleted) user", async () => {
    const pending = await usersService.create(
      buildUserPayload({ email: "reject-then-approve@chowk.test", status: UserStatus.PENDING }),
      superActor,
      "req-rej-app-1",
    );
    await usersService.reject(pending.id, "Rejected first", superActor, "req-rej-app-2");
    await expect(
      usersService.approve(
        pending.id,
        { shopId: new Types.ObjectId().toString() },
        superActor,
        "req-rej-app-3",
      ),
    ).rejects.toMatchObject({ errorCode: "USER_NOT_FOUND" });
  });
});
