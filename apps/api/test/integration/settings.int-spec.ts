import { getConnectionToken } from "@nestjs/mongoose";
import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Connection } from "mongoose";
import { PERMISSIONS, UserStatus } from "@chowk/shared";
import type { AuthenticatedUser } from "../../src/auth/auth.types";
import { SettingsService } from "../../src/settings/settings.service";
import { createTestApp } from "../helpers/create-test-app";

jest.setTimeout(30_000);

describe("Platform settings persistence (integration)", () => {
  let app: NestExpressApplication;
  let connection: Connection;
  let settingsService: SettingsService;
  let superActor: AuthenticatedUser;

  beforeAll(async () => {
    const ctx = await createTestApp();
    app = ctx.app;
    connection = app.get<Connection>(getConnectionToken());
    settingsService = app.get(SettingsService);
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
      jti: "settings-int-jti",
    };
  });

  afterAll(async () => {
    await app.close();
  });

  it("preserves both keys when two concurrent patches update different settings keys", async () => {
    await settingsService.patch(
      { selfRegistration: { enabled: false }, phone: { enabled: true } },
      superActor,
      "req-reset",
    );

    await Promise.all([
      settingsService.patch({ selfRegistration: { enabled: true } }, superActor, "req-p1"),
      settingsService.patch({ phone: { enabled: false } }, superActor, "req-p2"),
    ]);

    const current = await settingsService.get();
    expect(current.selfRegistration.enabled).toBe(true);
    expect(current.phone.enabled).toBe(false);
  });
});
