import { getConnectionToken } from "@nestjs/mongoose";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { Types, type Connection } from "mongoose";
import { PERMISSIONS, UserStatus } from "@chowk/shared";
import type { AuthenticatedUser } from "../../src/auth/auth.types";
import { OtpService } from "../../src/auth/otp.service";
import { SettingsService } from "../../src/settings/settings.service";
import { SMS_PROVIDER } from "../../src/sms/sms-provider.interface";
import { MemorySmsProvider } from "../../src/sms/drivers/memory-sms.provider";
import { UsersService } from "../../src/users/users.service";
import { createTestApp } from "../helpers/create-test-app";
import { buildUserPayload } from "../helpers/factories";

jest.setTimeout(30_000);

function extractCode(message: string): string {
  const match = message.match(/\b(\d{6})\b/);
  if (!match) {
    throw new Error(`No 6-digit code in SMS message: ${message}`);
  }
  return match[1]!;
}

describe("OTP challenges & persistence (integration)", () => {
  let app: NestExpressApplication;
  let connection: Connection;
  let otpService: OtpService;
  let usersService: UsersService;
  let settingsService: SettingsService;
  let smsProvider: MemorySmsProvider;
  let superActor: AuthenticatedUser;
  let seq = 0;

  const makeActor = async (phone: string): Promise<AuthenticatedUser> => {
    const created = await usersService.create(
      buildUserPayload({ email: `otp-int-${++seq}@chowk.test`, phone }),
      superActor,
      `req-otp-create-${seq}`,
    );
    return {
      id: created.id,
      email: created.email,
      phone: created.phone,
      name: created.name,
      status: UserStatus.ACTIVE,
      shopId: null,
      roleIds: [],
      roleSlugs: [],
      grantedPermissions: [],
      deniedPermissions: [],
      effectivePermissions: [],
      phoneVerifiedAt: null,
      lastLoginAt: null,
      createdAt: new Date(created.createdAt),
      updatedAt: new Date(created.updatedAt),
      jti: `otp-int-jti-${seq}`,
    };
  };

  beforeAll(async () => {
    const ctx = await createTestApp({ otpResendCooldown: "0s", otpMaxSendsPerHour: 20 });
    app = ctx.app;
    connection = app.get<Connection>(getConnectionToken());
    otpService = app.get(OtpService);
    usersService = app.get(UsersService);
    settingsService = app.get(SettingsService);
    smsProvider = app.get<MemorySmsProvider>(SMS_PROVIDER);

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
      phoneVerifiedAt: null,
      lastLoginAt: null,
      createdAt: new Date(),
      updatedAt: new Date(),
      jti: "otp-super-jti",
    };

    await settingsService.patch(
      { phone: { enabled: true }, sms: { enabled: true } },
      superActor,
      "req-otp-init-settings",
    );
  });

  afterAll(async () => {
    await app.close();
  });

  it("creates TTL and userId+createdAt indexes on otpChallenges", async () => {
    const indexes = (await connection.collection("otpChallenges").indexes()) as Array<{
      key: Record<string, number>;
      expireAfterSeconds?: number;
    }>;
    expect(indexes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({ key: { expiresAt: 1 }, expireAfterSeconds: 0 }),
        expect.objectContaining({ key: { userId: 1, createdAt: -1 } }),
      ]),
    );
  });

  it("locks the challenge after max wrong attempts so the correct code afterwards still fails", async () => {
    const actor = await makeActor("+9779804440001");
    smsProvider.clear();
    await otpService.sendPhoneVerification(actor, "req-lock-send");
    const realCode = extractCode(smsProvider.sent[0]!.message);
    const wrongCode = realCode === "000000" ? "111111" : "000000";

    for (let i = 0; i < 5; i++) {
      await expect(
        otpService.confirmPhoneVerification(wrongCode, actor, `req-lock-wrong-${i}`),
      ).rejects.toMatchObject({ errorCode: "AUTH_OTP_INVALID" });
    }

    await expect(
      otpService.confirmPhoneVerification(realCode, actor, "req-lock-real"),
    ).rejects.toMatchObject({ errorCode: "AUTH_OTP_INVALID" });
  });

  it("increments attempts atomically on concurrent confirm attempts and never exceeds max attempts", async () => {
    const actor = await makeActor("+9779804440002");
    smsProvider.clear();
    await otpService.sendPhoneVerification(actor, "req-conc-send");
    const realCode = extractCode(smsProvider.sent[0]!.message);
    const wrongCode = realCode === "000000" ? "111111" : "000000";

    const results = await Promise.allSettled(
      Array.from({ length: 10 }, (_, i) =>
        otpService.confirmPhoneVerification(wrongCode, actor, `req-conc-${i}`),
      ),
    );
    expect(results.every((r) => r.status === "rejected")).toBe(true);

    const challenge = await connection
      .collection("otpChallenges")
      .findOne({ userId: new Types.ObjectId(actor.id) }, { sort: { createdAt: -1 } });
    expect(challenge?.attempts).toBe(5);
  });

  it("rejects an expired challenge with AUTH_OTP_INVALID", async () => {
    const actor = await makeActor("+9779804440003");
    smsProvider.clear();
    await otpService.sendPhoneVerification(actor, "req-exp-send");
    const realCode = extractCode(smsProvider.sent[0]!.message);

    await connection
      .collection("otpChallenges")
      .updateMany(
        { userId: new Types.ObjectId(actor.id) },
        { $set: { expiresAt: new Date(Date.now() - 10_000) } },
      );

    await expect(
      otpService.confirmPhoneVerification(realCode, actor, "req-exp-confirm"),
    ).rejects.toMatchObject({ errorCode: "AUTH_OTP_INVALID" });
  });

  it("invalidates the previous challenge when a new send occurs", async () => {
    const actor = await makeActor("+9779804440004");
    smsProvider.clear();
    await otpService.sendPhoneVerification(actor, "req-inv-1");
    const firstCode = extractCode(smsProvider.sent[0]!.message);

    await otpService.sendPhoneVerification(actor, "req-inv-2");
    const secondCode = extractCode(smsProvider.sent[1]!.message);

    if (firstCode !== secondCode) {
      await expect(
        otpService.confirmPhoneVerification(firstCode, actor, "req-inv-old"),
      ).rejects.toMatchObject({ errorCode: "AUTH_OTP_INVALID" });
    }

    await expect(
      otpService.confirmPhoneVerification(secondCode, actor, "req-inv-new"),
    ).resolves.toMatchObject({ phoneVerified: true });
  });

  it("invalidates an open challenge when the user's phone changes", async () => {
    const actor = await makeActor("+9779804440005");
    smsProvider.clear();
    await otpService.sendPhoneVerification(actor, "req-chg-send");
    const code = extractCode(smsProvider.sent[0]!.message);

    await usersService.update(actor.id, { phone: "+9779804440006" }, superActor, "req-chg-upd");

    await expect(
      otpService.confirmPhoneVerification(code, actor, "req-chg-confirm"),
    ).rejects.toMatchObject({ errorCode: "AUTH_OTP_INVALID" });
  });

  it("enforces daily limit by counting challenges created since 00:00 UTC", async () => {
    const actor = await makeActor("+9779804440099");
    const otherUserId = new Types.ObjectId();
    const now = new Date();
    const yesterday = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - 1, 23, 59),
    );
    const today = new Date(
      Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 1),
    );

    await connection.collection("otpChallenges").deleteMany({});
    await connection.collection("otpChallenges").insertMany([
      ...Array.from({ length: 5 }, (_, i) => ({
        userId: otherUserId,
        purpose: "PHONE_VERIFY",
        phone: `+9779804441${String(i).padStart(3, "0")}`,
        codeHash: "a".repeat(64),
        attempts: 0,
        expiresAt: new Date(now.getTime() + 600_000),
        consumedAt: null,
        createdAt: yesterday,
      })),
      ...Array.from({ length: 200 }, (_, i) => ({
        userId: otherUserId,
        purpose: "PHONE_VERIFY",
        phone: `+9779804442${String(i).padStart(3, "0")}`,
        codeHash: "b".repeat(64),
        attempts: 0,
        expiresAt: new Date(now.getTime() + 600_000),
        consumedAt: null,
        createdAt: today,
      })),
    ]);

    await expect(otpService.sendPhoneVerification(actor, "req-dl-over")).rejects.toMatchObject({
      errorCode: "COMMON_RATE_LIMITED",
    });
  });
});
