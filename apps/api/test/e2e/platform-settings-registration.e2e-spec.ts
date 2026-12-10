import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Connection } from "mongoose";
import request from "supertest";
import { RoleScope } from "@chowk/shared";
import {
  createTestApp,
  TEST_SUPERADMIN_EMAIL,
  TEST_SUPERADMIN_PASSWORD,
} from "../helpers/create-test-app";
import { buildRolePayload, loginAs } from "../helpers/factories";

jest.setTimeout(60_000);

describe("platform settings and registration (e2e)", () => {
  let app: NestExpressApplication;
  let connection: Connection;
  let api: string;
  let superToken: string;
  let shopToken: string;
  let shopRoleId: string;
  let seq = 0;

  const uniqueEmail = (prefix: string) => `${prefix}-${++seq}@chowk.test`;
  const registration = (email: string, phone?: string) => ({
    name: "New Merchant",
    email,
    password: "MerchantPassword123!",
    ...(phone ? { phone } : {}),
  });

  let shopSequence = 0;
  const createTestShop = async (): Promise<string> => {
    shopSequence += 1;
    const response = await request(app.getHttpServer())
      .post(`${api}/shops`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        slug: `switch-shop-${shopSequence}`,
        name: { en: "Switch shop", ne: "पसल" },
        templateType: "TRACKING",
        businessType: "GARAGE",
      })
      .expect(201);
    return response.body.data._id as string;
  };

  const setSwitches = async (switches: {
    selfRegistration?: { enabled: boolean };
    phone?: { enabled?: boolean; verificationRequired?: boolean };
    sms?: { enabled?: boolean };
  }) => {
    await request(app.getHttpServer())
      .patch(`${api}/settings`)
      .set("Authorization", `Bearer ${superToken}`)
      .send(switches)
      .expect(200);
  };

  beforeAll(async () => {
    const context = await createTestApp();
    app = context.app;
    connection = context.connection;
    api = context.apiPath;
    superToken = (await loginAs(app, api, TEST_SUPERADMIN_EMAIL, TEST_SUPERADMIN_PASSWORD))
      .accessToken;
    const role = await request(app.getHttpServer())
      .post(`${api}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .send(
        buildRolePayload({
          name: "Shop Approver Test",
          slug: "shop-approver-test",
          scope: RoleScope.SHOP,
          permissions: ["users:read"],
        }),
      )
      .expect(201);
    shopRoleId = role.body.data.id;
    const shop = await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: "switch-shop-admin@chowk.test",
        password: "ShopPassword123!",
        name: "Shop Admin",
        shopId: await createTestShop(),
        roleIds: [shopRoleId],
      })
      .expect(201);
    const login = await loginAs(app, api, shop.body.data.email, "ShopPassword123!");
    shopToken = login.accessToken;
  });

  afterAll(async () => {
    await app.close();
  });

  it("serves public feature switches", async () => {
    await setSwitches({
      selfRegistration: { enabled: false },
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: false },
    });
    const publicSettings = await request(app.getHttpServer())
      .get(`${api}/settings/public`)
      .expect(200);
    expect(publicSettings.body.data).toEqual({
      selfRegistrationEnabled: false,
      phoneEnabled: true,
      smsEnabled: false,
      phoneVerificationRequired: false,
    });
  });

  it("enables self-registration via PATCH /settings", async () => {
    await setSwitches({
      selfRegistration: { enabled: false },
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: false },
    });
    const updated = await request(app.getHttpServer())
      .patch(`${api}/settings`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ selfRegistration: { enabled: true } })
      .expect(200);
    expect(updated.body.data).toEqual({
      selfRegistration: { enabled: true },
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: false },
    });
  });

  it("returns 403 when self-registration is disabled and 202 when enabled", async () => {
    await setSwitches({ selfRegistration: { enabled: false }, phone: { enabled: true } });
    await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration(uniqueEmail("reg-disabled")))
      .expect(403)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_REGISTRATION_DISABLED"));

    await setSwitches({ selfRegistration: { enabled: true } });
    await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration(uniqueEmail("reg-enabled")))
      .expect(202);
  });

  it("returns identical 202 body for duplicate email registrations", async () => {
    await setSwitches({ selfRegistration: { enabled: true }, phone: { enabled: true } });
    const email = uniqueEmail("dup-email");
    const first = await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration(email))
      .expect(202);
    const duplicate = await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration(email.toUpperCase()))
      .expect(202);
    expect(first.body.data).toEqual(duplicate.body.data);

    const raceEmail = uniqueEmail("dup-email-race");
    const raced = await Promise.all(
      [1, 2].map(() =>
        request(app.getHttpServer()).post(`${api}/auth/register`).send(registration(raceEmail)),
      ),
    );
    expect(raced.map((response) => response.status)).toEqual([202, 202]);
    expect(raced[0]!.body.data).toEqual(raced[1]!.body.data);
    expect(
      await connection.collection("users").countDocuments({ email: raceEmail, deletedAt: null }),
    ).toBe(1);
  });

  it("returns identical 202 body for duplicate phone registrations", async () => {
    await setSwitches({ selfRegistration: { enabled: true }, phone: { enabled: true } });
    const phone = "+9779800000011";
    const phoneFirst = await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration(uniqueEmail("dup-phone-1"), phone))
      .expect(202);
    const phoneDuplicate = await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration(uniqueEmail("dup-phone-2"), phone))
      .expect(202);
    expect(phoneFirst.body.data).toEqual(phoneDuplicate.body.data);
  });

  it("approves a pending user with 200, blocks pending login, and allows login after approval", async () => {
    await setSwitches({ selfRegistration: { enabled: true }, phone: { enabled: true } });
    const email = uniqueEmail("approve-flow");
    await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration(email))
      .expect(202);

    const pending = await connection.collection("users").findOne({ email, deletedAt: null });
    expect(pending).toBeTruthy();

    const pendingList = await request(app.getHttpServer())
      .get(`${api}/users?status=PENDING`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(200);
    expect(
      pendingList.body.data.some((user: { id: string }) => user.id === pending!._id.toString()),
    ).toBe(true);

    await request(app.getHttpServer())
      .post(`${api}/auth/login`)
      .send({ identifier: email, password: "wrong-password" })
      .expect(401)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_INVALID_CREDENTIALS"));
    await request(app.getHttpServer())
      .post(`${api}/auth/login`)
      .send({ identifier: email, password: "MerchantPassword123!" })
      .expect(403)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_ACCOUNT_PENDING"));

    const approvePayload = { shopId: await createTestShop(), roleIds: [shopRoleId] };
    const approvals = await Promise.all(
      [1, 2].map(() =>
        request(app.getHttpServer())
          .post(`${api}/users/${pending!._id}/approve`)
          .set("Authorization", `Bearer ${superToken}`)
          .send(approvePayload),
      ),
    );
    expect(approvals.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(approvals.find((r) => r.status === 409)?.body.error.code).toBe("USER_NOT_PENDING");

    const login = await loginAs(app, api, email, "MerchantPassword123!");
    const me = await request(app.getHttpServer())
      .get(`${api}/auth/me`)
      .set("Authorization", `Bearer ${login.accessToken}`)
      .expect(200);
    expect(me.body.data.user.shopId).toBe(approvePayload.shopId);
    expect(me.body.data.user.roleIds).toEqual([shopRoleId]);
  });

  it("rejects a pending user with 200 and sets deletedAt", async () => {
    await setSwitches({ selfRegistration: { enabled: true }, phone: { enabled: true } });
    const email = uniqueEmail("reject-flow");
    await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration(email))
      .expect(202);
    const pending = await connection.collection("users").findOne({ email, deletedAt: null });
    await request(app.getHttpServer())
      .post(`${api}/users/${pending!._id}/reject`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ reason: "Not eligible" })
      .expect(200);
    const rejected = await connection.collection("users").findOne({ _id: pending!._id });
    expect(rejected?.deletedAt).toBeTruthy();
  });

  it("denies shop admin on GET /settings with AUTH_FORBIDDEN", async () => {
    await request(app.getHttpServer())
      .get(`${api}/settings`)
      .set("Authorization", `Bearer ${shopToken}`)
      .expect(403)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_FORBIDDEN"));
  });

  it("denies shop admin on PATCH /settings with AUTH_FORBIDDEN", async () => {
    await request(app.getHttpServer())
      .patch(`${api}/settings`)
      .set("Authorization", `Bearer ${shopToken}`)
      .send({ phone: { enabled: false } })
      .expect(403)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_FORBIDDEN"));
  });

  it("denies shop admin on POST /users/:id/approve with AUTH_FORBIDDEN", async () => {
    await request(app.getHttpServer())
      .post(`${api}/users/000000000000000000000001/approve`)
      .set("Authorization", `Bearer ${shopToken}`)
      .send({ shopId: await createTestShop() })
      .expect(403)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_FORBIDDEN"));
  });

  it("denies shop admin on POST /users/:id/reject with AUTH_FORBIDDEN", async () => {
    await request(app.getHttpServer())
      .post(`${api}/users/000000000000000000000001/reject`)
      .set("Authorization", `Bearer ${shopToken}`)
      .send({})
      .expect(403)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_FORBIDDEN"));
  });

  it("rejects PLATFORM roles and approval privilege escalation", async () => {
    await setSwitches({ selfRegistration: { enabled: true }, phone: { enabled: true } });
    const platformRole = await request(app.getHttpServer())
      .post(`${api}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .send(
        buildRolePayload({
          name: "Platform Scope Test",
          slug: "platform-scope-test",
          scope: RoleScope.PLATFORM,
          permissions: ["shops:read"],
        }),
      )
      .expect(201);
    const targetEmail = uniqueEmail("platform-role-target");
    await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration(targetEmail))
      .expect(202);
    const pending = await connection
      .collection("users")
      .findOne({ email: targetEmail, deletedAt: null });
    await request(app.getHttpServer())
      .post(`${api}/users/${pending!._id}/approve`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ shopId: await createTestShop(), roleIds: [platformRole.body.data.id] })
      .expect(422)
      .expect((r) => expect(r.body.error.code).toBe("USER_SCOPE_INVALID"));

    const approverRole = await request(app.getHttpServer())
      .post(`${api}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .send(
        buildRolePayload({
          name: "Narrow Approver",
          slug: "narrow-approver",
          scope: RoleScope.PLATFORM,
          permissions: ["users:approve"],
        }),
      )
      .expect(201);
    const approver = await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: uniqueEmail("narrow-approver"),
        password: "ApproverPassword123!",
        name: "Narrow Approver",
        roleIds: [approverRole.body.data.id],
      })
      .expect(201);
    const token = (await loginAs(app, api, approver.body.data.email, "ApproverPassword123!"))
      .accessToken;
    await request(app.getHttpServer())
      .post(`${api}/users/${pending!._id}/approve`)
      .set("Authorization", `Bearer ${token}`)
      .send({ shopId: await createTestShop(), roleIds: [shopRoleId] })
      .expect(403)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_FORBIDDEN"));
  });

  it("rejects unknown settings keys", async () => {
    await request(app.getHttpServer())
      .patch(`${api}/settings`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ unknown: true })
      .expect(422);
  });

  it("rejects invalid cross-field settings combinations with field details", async () => {
    await setSwitches({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: false },
    });
    await request(app.getHttpServer())
      .patch(`${api}/settings`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ sms: { enabled: true }, phone: { enabled: false } })
      .expect(422)
      .expect((r) => {
        expect(r.body.error.code).toBe("COMMON_VALIDATION_FAILED");
        expect(r.body.error.details).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ field: "sms.enabled" }),
            expect.objectContaining({ field: "phone.enabled" }),
          ]),
        );
      });

    await request(app.getHttpServer())
      .patch(`${api}/settings`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ phone: { verificationRequired: true }, sms: { enabled: false } })
      .expect(422)
      .expect((r) => {
        expect(r.body.error.code).toBe("COMMON_VALIDATION_FAILED");
        expect(r.body.error.details).toEqual(
          expect.arrayContaining([
            expect.objectContaining({ field: "phone.verificationRequired" }),
            expect.objectContaining({ field: "sms.enabled" }),
          ]),
        );
      });
  });

  it("blocks a new phone on admin user create when phone.enabled is false", async () => {
    await setSwitches({ phone: { enabled: false } });
    await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: uniqueEmail("phone-create-blocked"),
        password: "PhonePassword123!",
        name: "Blocked Phone",
        phone: "+9779800000033",
      })
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe("PHONE_DISABLED"));
  });

  it("blocks a new phone on admin user update when phone.enabled is false", async () => {
    await setSwitches({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: false },
    });
    const created = await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: uniqueEmail("phone-update-target"),
        password: "PhonePassword123!",
        name: "Update Target",
      })
      .expect(201);

    await setSwitches({ phone: { enabled: false } });
    await request(app.getHttpServer())
      .patch(`${api}/users/${created.body.data.id}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ phone: "+9779800000044" })
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe("PHONE_DISABLED"));
  });

  it("blocks a new phone on registration when phone.enabled is false", async () => {
    await setSwitches({ selfRegistration: { enabled: true }, phone: { enabled: false } });
    await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration(uniqueEmail("phone-reg-blocked"), "+9779800000099"))
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe("PHONE_DISABLED"));
  });

  it("returns generic AUTH_INVALID_CREDENTIALS for phone login when phone.enabled is false, identical to wrong password", async () => {
    await setSwitches({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: false },
    });
    const phone = "+9779800000055";
    const email = uniqueEmail("phone-login-off");
    await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email,
        password: "PhonePassword123!",
        name: "Phone Login User",
        phone,
      })
      .expect(201);

    const wrongPasswordRes = await request(app.getHttpServer())
      .post(`${api}/auth/login`)
      .send({ identifier: email, password: "wrong-password" })
      .expect(401);

    await setSwitches({ phone: { enabled: false } });
    const phoneOffRes = await request(app.getHttpServer())
      .post(`${api}/auth/login`)
      .send({ identifier: phone, password: "PhonePassword123!" })
      .expect(401);

    expect(phoneOffRes.body.error.code).toBe("AUTH_INVALID_CREDENTIALS");
    expect({ ...phoneOffRes.body.error, requestId: undefined }).toEqual({
      ...wrongPasswordRes.body.error,
      requestId: undefined,
    });
  });

  it("leaves existing stored phone numbers untouched when phone.enabled is turned off", async () => {
    await setSwitches({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: false },
    });
    const phone = "+9779800000022";
    const withPhone = await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: uniqueEmail("phone-stored-untouched"),
        password: "PhonePassword123!",
        name: "Phone User",
        phone,
      })
      .expect(201);

    await setSwitches({ phone: { enabled: false } });
    const fetched = await request(app.getHttpServer())
      .get(`${api}/users/${withPhone.body.data.id}`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(200);
    expect(fetched.body.data.phone).toBe(phone);
  });

  it("allows clearing a phone number with null or empty even when phone.enabled is false", async () => {
    await setSwitches({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: false },
    });
    const first = await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: uniqueEmail("phone-clear-null"),
        password: "PhonePassword123!",
        name: "Clear Null",
        phone: "+9779800000061",
      })
      .expect(201);
    const second = await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: uniqueEmail("phone-clear-empty"),
        password: "PhonePassword123!",
        name: "Clear Empty",
        phone: "+9779800000062",
      })
      .expect(201);

    await setSwitches({ phone: { enabled: false } });
    const clearedNull = await request(app.getHttpServer())
      .patch(`${api}/users/${first.body.data.id}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ phone: null })
      .expect(200);
    expect(clearedNull.body.data.phone).toBeNull();

    const clearedEmpty = await request(app.getHttpServer())
      .patch(`${api}/users/${second.body.data.id}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ phone: "" })
      .expect(200);
    expect(clearedEmpty.body.data.phone).toBeNull();
  });
});

describe("registration throttle (e2e)", () => {
  let app: NestExpressApplication;
  let api: string;
  beforeAll(async () => {
    const context = await createTestApp({ useRealThrottle: true });
    app = context.app;
    api = context.apiPath;
  });
  afterAll(async () => {
    await app.close();
  });
  it("limits the sixth registration from the same IP in one hour", async () => {
    for (let i = 0; i < 5; i++)
      await request(app.getHttpServer())
        .post(`${api}/auth/register`)
        .send({
          name: "Throttle User",
          email: `throttle-${i}@chowk.test`,
          password: "Password123!",
        })
        .expect(403);
    await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send({ name: "Throttle User", email: "throttle-6@chowk.test", password: "Password123!" })
      .expect(429)
      .expect((r) => expect(r.body.error.code).toBe("COMMON_RATE_LIMITED"));
  });
});
