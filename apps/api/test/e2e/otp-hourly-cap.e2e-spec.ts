import type { NestExpressApplication } from "@nestjs/platform-express";
import request from "supertest";
import {
  createTestApp,
  TEST_SUPERADMIN_EMAIL,
  TEST_SUPERADMIN_PASSWORD,
} from "../helpers/create-test-app";
import { loginAs } from "../helpers/factories";

jest.setTimeout(60_000);

describe("OTP hourly send cap (e2e)", () => {
  let app: NestExpressApplication;
  let api: string;
  let superToken: string;

  beforeAll(async () => {
    const ctx = await createTestApp({ otpResendCooldown: "0s", otpMaxSendsPerHour: 2 });
    app = ctx.app;
    api = ctx.apiPath;
    superToken = (await loginAs(app, api, TEST_SUPERADMIN_EMAIL, TEST_SUPERADMIN_PASSWORD))
      .accessToken;
    await request(app.getHttpServer())
      .patch(`${api}/settings`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ phone: { enabled: true }, sms: { enabled: true } })
      .expect(200);
  });

  afterAll(async () => {
    await app.close();
  });

  it("enforces hourly send cap with COMMON_RATE_LIMITED", async () => {
    const email = "otp-hourly-cap@chowk.test";
    const password = "OtpHourlyPassword123!";
    await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ email, password, name: "Hourly User", phone: "+9779805550099" })
      .expect(201);
    const login = await loginAs(app, api, email, password);

    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${login.accessToken}`)
      .expect(200);
    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${login.accessToken}`)
      .expect(200);
    await request(app.getHttpServer())
      .post(`${api}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${login.accessToken}`)
      .expect(429)
      .expect((r) => expect(r.body.error.code).toBe("COMMON_RATE_LIMITED"));
  });
});
