import { getConnectionToken } from "@nestjs/mongoose";
import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Connection } from "mongoose";
import { PERMISSIONS, UserStatus } from "@chowk/shared";
import type { AuthenticatedUser } from "../../src/auth/auth.types";
import { RegistrationService } from "../../src/auth/registration.service";
import { UsersService } from "../../src/users/users.service";
import { createTestApp } from "../helpers/create-test-app";

jest.setTimeout(30_000);

describe("Registration persistence (integration)", () => {
  let app: NestExpressApplication;
  let connection: Connection;
  let registration: RegistrationService;
  let usersService: UsersService;
  let superActor: AuthenticatedUser;

  beforeAll(async () => {
    const ctx = await createTestApp();
    app = ctx.app;
    connection = app.get<Connection>(getConnectionToken());
    registration = app.get(RegistrationService);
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
      jti: "reg-int-jti",
    };
    await connection
      .collection("platformSettings")
      .updateOne({ _id: "platform" as never }, { $set: { "selfRegistration.enabled": true } });
  });
  afterAll(async () => {
    await app.close();
  });

  it("creates one user for concurrent duplicate registrations and returns identical acknowledgements", async () => {
    const input = {
      name: "Race Registration",
      email: "race-register@chowk.test",
      password: "Password123!",
    };
    const results = await Promise.all([
      registration.register(input, "race-one"),
      registration.register(input, "race-two"),
    ]);
    expect(results[0]).toEqual(results[1]);
    expect(await connection.collection("users").countDocuments({ email: input.email })).toBe(1);
  });

  it("creates a new PENDING user when registering again with the same email after rejection", async () => {
    const email = "re-register-after-reject@chowk.test";
    const phone = "+9779803333301";
    await registration.register(
      { name: "First Attempt", email, phone, password: "Password123!" },
      "reg-rej-1",
    );
    const first = await connection.collection("users").findOne({ email, deletedAt: null });
    expect(first).toBeTruthy();

    await usersService.reject(first!._id.toString(), "Incomplete info", superActor, "rej-1");

    await registration.register(
      { name: "Second Attempt", email, phone, password: "Password123!" },
      "reg-rej-2",
    );
    const activePending = await connection.collection("users").findOne({ email, deletedAt: null });
    expect(activePending).toBeTruthy();
    expect(activePending!._id.toString()).not.toBe(first!._id.toString());
    expect(activePending!.status).toBe(UserStatus.PENDING);
    expect(activePending!.name).toBe("Second Attempt");
  });
});
