import type { NestExpressApplication } from "@nestjs/platform-express";
import { getConnectionToken } from "@nestjs/mongoose";
import { Types, type Connection } from "mongoose";
import { PERMISSIONS, UserStatus } from "@chowk/shared";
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
        expect.objectContaining({ key: { email: 1 }, unique: true }),
        expect.objectContaining({ key: { phone: 1 }, unique: true, sparse: true }),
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
});
