import type { NestExpressApplication } from "@nestjs/platform-express";
import request from "supertest";
import { MemorySmsProvider } from "../../src/sms/drivers/memory-sms.provider";
import { SMS_PROVIDER } from "../../src/sms/sms-provider.interface";
import {
  createTestApp,
  TEST_SUPERADMIN_EMAIL,
  TEST_SUPERADMIN_PASSWORD,
} from "../helpers/create-test-app";
import { loginAs } from "../helpers/factories";

jest.setTimeout(60_000);

function extractCode(message: string): string {
  const match = message.match(/\b(\d{6})\b/);
  if (!match) {
    throw new Error(`No 6-digit code in SMS message: ${message}`);
  }
  return match[1]!;
}

describe("OTP phone verification (e2e)", () => {
  let app: NestExpressApplication;
  let api: string;
  let superToken: string;
  let smsProvider: MemorySmsProvider;
  let seq = 0;

  const uniqueEmail = (prefix: string) => `${prefix}-${++seq}@chowk.test`;
  const setSwitches = async (switches: {
    phone?: { enabled?: boolean; verificationRequired?: boolean };
    sms?: { enabled?: boolean };
  }) => {
    await request(app.getHttpServer())
      .patch(`${api}/settings`)
      .set("Authorization", `Bearer ${superToken}`)
      .send(switches)
      .expect(200);
  };

  const createAndLoginUser = async (phone?: string) => {
    const email = uniqueEmail("otp-e2e");
    const password = "OtpUserPassword123!";
    await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email,
        password,
        name: "OTP User",
        ...(phone ? { phone } : {}),
      })
      .expect(201);
    const login = await loginAs(app, api, email, password);
    return { email, password, token: login.accessToken };
  };

  beforeAll(async () => {
    const ctx = await createTestApp();
    app = ctx.app;
    api = ctx.apiPath;
    smsProvider = app.get<MemorySmsProvider>(SMS_PROVIDER);
    superToken = (await loginAs(app, api, TEST_SUPERADMIN_EMAIL, TEST_SUPERADMIN_PASSWORD))
      .accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it("sends and confirms OTP and sets phoneVerified true in GET /auth/me without leaking the code", async () => {
    await setSwitches({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: true },
    });
    const user = await createAndLoginUser("+9779805550001");
    smsProvider.clear();

    const sendRes = await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${user.token}`)
      .expect(200);
    expect(sendRes.body.data).toEqual({
      sent: true,
      resendAvailableAt: expect.any(String),
      expiresAt: expect.any(String),
    });

    const code = extractCode(smsProvider.sent[0]!.message);
    expect(JSON.stringify(sendRes.body)).not.toContain(code);

    const confirmRes = await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/confirm`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ code })
      .expect(200);
    expect(confirmRes.body.data.phoneVerified).toBe(true);

    const meRes = await request(app.getHttpServer())
      .get(`${api}/auth/me`)
      .set("Authorization", `Bearer ${user.token}`)
      .expect(200);
    expect(meRes.body.data.phoneVerified).toBe(true);
  });

  it("returns AUTH_OTP_INVALID on wrong code and prevents reuse of a consumed code", async () => {
    await setSwitches({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: true },
    });
    const user = await createAndLoginUser("+9779805550002");
    smsProvider.clear();

    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${user.token}`)
      .expect(200);

    const code = extractCode(smsProvider.sent[0]!.message);
    const wrongCode = code === "000000" ? "111111" : "000000";

    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/confirm`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ code: wrongCode })
      .expect(422)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_OTP_INVALID"));

    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/confirm`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ code })
      .expect(200);

    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/confirm`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ code })
      .expect(422)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_OTP_INVALID"));
  });

  it("enforces resend cooldown with COMMON_RATE_LIMITED", async () => {
    await setSwitches({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: true },
    });
    const user = await createAndLoginUser("+9779805550003");
    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${user.token}`)
      .expect(200);

    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${user.token}`)
      .expect(429)
      .expect((r) => expect(r.body.error.code).toBe("COMMON_RATE_LIMITED"));
  });

  it("returns SMS_DISABLED when sms.enabled is false", async () => {
    await setSwitches({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: false },
    });
    const user = await createAndLoginUser("+9779805550004");
    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${user.token}`)
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe("SMS_DISABLED"));
  });

  it("returns PHONE_DISABLED when phone.enabled is false", async () => {
    await setSwitches({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: false },
    });
    const user = await createAndLoginUser("+9779805550005");
    await setSwitches({ phone: { enabled: false } });
    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${user.token}`)
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe("PHONE_DISABLED"));
  });

  it("returns PHONE_NOT_SET when user has no phone", async () => {
    await setSwitches({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: true },
    });
    const user = await createAndLoginUser();
    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${user.token}`)
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe("PHONE_NOT_SET"));
  });

  it("returns PHONE_ALREADY_VERIFIED when user phone is already verified", async () => {
    await setSwitches({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: true },
    });
    const user = await createAndLoginUser("+9779805550006");
    smsProvider.clear();
    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${user.token}`)
      .expect(200);
    const code = extractCode(smsProvider.sent[0]!.message);
    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/confirm`)
      .set("Authorization", `Bearer ${user.token}`)
      .send({ code })
      .expect(200);

    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${user.token}`)
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe("PHONE_ALREADY_VERIFIED"));
  });

  it("returns AUTH_UNAUTHENTICATED for unauthenticated OTP requests", async () => {
    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .expect(401)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_UNAUTHENTICATED"));
    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/confirm`)
      .send({ code: "123456" })
      .expect(401)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_UNAUTHENTICATED"));
  });

  it("enforces verificationRequired on phone login while keeping email login working", async () => {
    await setSwitches({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: true },
    });
    const unverifiedPhone = "+9779805550007";
    const verifiedPhone = "+9779805550008";
    const unverified = await createAndLoginUser(unverifiedPhone);
    const verified = await createAndLoginUser(verifiedPhone);

    smsProvider.clear();
    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${verified.token}`)
      .expect(200);
    const code = extractCode(smsProvider.sent[0]!.message);
    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/confirm`)
      .set("Authorization", `Bearer ${verified.token}`)
      .send({ code })
      .expect(200);

    await setSwitches({
      phone: { enabled: true, verificationRequired: true },
      sms: { enabled: true },
    });

    const wrongPasswordRes = await request(app.getHttpServer())
      .post(`${api}/auth/login`)
      .send({ identifier: unverified.email, password: "wrong-password" })
      .expect(401);
    const unverifiedPhoneRes = await request(app.getHttpServer())
      .post(`${api}/auth/login`)
      .send({ identifier: unverifiedPhone, password: unverified.password })
      .expect(401);
    expect({ ...unverifiedPhoneRes.body.error, requestId: undefined }).toEqual({
      ...wrongPasswordRes.body.error,
      requestId: undefined,
    });

    await request(app.getHttpServer())
      .post(`${api}/auth/login`)
      .send({ identifier: verifiedPhone, password: verified.password })
      .expect(200);
    await request(app.getHttpServer())
      .post(`${api}/auth/login`)
      .send({ identifier: unverified.email, password: unverified.password })
      .expect(200);
    await request(app.getHttpServer())
      .post(`${api}/auth/login`)
      .send({ identifier: verified.email, password: verified.password })
      .expect(200);
  });
});
