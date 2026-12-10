import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Connection } from "mongoose";
import request from "supertest";
import { RoleScope } from "@chowk/shared";
import {
  createTestApp,
  TEST_SUPERADMIN_EMAIL,
  TEST_SUPERADMIN_PASSWORD,
} from "../helpers/create-test-app";
import { buildRolePayload, loginAs, makeShopId } from "../helpers/factories";

jest.setTimeout(60_000);

describe("platform settings and registration (e2e)", () => {
  let app: NestExpressApplication;
  let connection: Connection;
  let api: string;
  let superToken: string;
  let shopToken: string;
  let shopRoleId: string;
  const registration = (email: string, phone?: string) => ({
    name: "New Merchant",
    email,
    password: "MerchantPassword123!",
    ...(phone ? { phone } : {}),
  });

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
        shopId: makeShopId(),
        roleIds: [shopRoleId],
      })
      .expect(201);
    const login = await loginAs(app, api, shop.body.data.email, "ShopPassword123!");
    shopToken = login.accessToken;
  });
  afterAll(async () => {
    await app.close();
  });

  it("serves public switches, enables registration, suppresses duplicates, and approves or rejects pending users", async () => {
    const publicSettings = await request(app.getHttpServer())
      .get(`${api}/settings/public`)
      .expect(200);
    expect(publicSettings.body.data).toEqual({
      selfRegistrationEnabled: false,
      phoneEnabled: true,
    });
    await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration("reg-a@chowk.test"))
      .expect(403)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_REGISTRATION_DISABLED"));
    await request(app.getHttpServer())
      .patch(`${api}/settings`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ selfRegistration: { enabled: true } })
      .expect(200);
    const first = await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration("reg-a@chowk.test"))
      .expect(202);
    const duplicate = await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration("REG-A@chowk.test"))
      .expect(202);
    expect(first.body.data).toEqual(duplicate.body.data);
    const raced = await Promise.all(
      [1, 2].map(() =>
        request(app.getHttpServer())
          .post(`${api}/auth/register`)
          .send(registration("register-race@chowk.test")),
      ),
    );
    expect(raced.map((response) => response.status)).toEqual([202, 202]);
    expect(raced[0]!.body.data).toEqual(raced[1]!.body.data);
    expect(
      await connection.collection("users").countDocuments({ email: "register-race@chowk.test" }),
    ).toBe(1);
    const phoneFirst = await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration("register-phone-dup1@chowk.test", "+9779800000011"))
      .expect(202);
    const phoneDuplicate = await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration("register-phone-dup2@chowk.test", "+9779800000011"))
      .expect(202);
    expect(phoneFirst.body.data).toEqual(phoneDuplicate.body.data);
    const pending = await connection.collection("users").findOne({ email: "reg-a@chowk.test" });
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
      .send({ identifier: "reg-a@chowk.test", password: "wrong-password" })
      .expect(401)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_INVALID_CREDENTIALS"));
    await request(app.getHttpServer())
      .post(`${api}/auth/login`)
      .send({ identifier: "reg-a@chowk.test", password: "MerchantPassword123!" })
      .expect(403)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_ACCOUNT_PENDING"));
    const approvePayload = { shopId: makeShopId(), roleIds: [shopRoleId] };
    const approvals = await Promise.all(
      [1, 2].map(() =>
        request(app.getHttpServer())
          .post(`${api}/users/${pending!._id}/approve`)
          .set("Authorization", `Bearer ${superToken}`)
          .send(approvePayload),
      ),
    );
    expect(approvals.map((r) => r.status).sort()).toEqual([201, 409]);
    expect(approvals.find((r) => r.status === 409)?.body.error.code).toBe("USER_NOT_PENDING");
    const login = await loginAs(app, api, "reg-a@chowk.test", "MerchantPassword123!");
    const me = await request(app.getHttpServer())
      .get(`${api}/auth/me`)
      .set("Authorization", `Bearer ${login.accessToken}`)
      .expect(200);
    expect(me.body.data.user.shopId).toBe(approvePayload.shopId);
    expect(me.body.data.user.roleIds).toEqual([shopRoleId]);
    await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration("reg-b@chowk.test"))
      .expect(202);
    const pendingB = await connection.collection("users").findOne({ email: "reg-b@chowk.test" });
    await request(app.getHttpServer())
      .post(`${api}/users/${pendingB!._id}/reject`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ reason: "Not eligible" })
      .expect(201);
    const rejected = await connection.collection("users").findOne({ _id: pendingB!._id });
    expect(rejected?.deletedAt).toBeTruthy();
  });

  it("blocks platform settings and approval actions for a shop administrator", async () => {
    for (const call of [
      request(app.getHttpServer()).get(`${api}/settings`),
      request(app.getHttpServer())
        .patch(`${api}/settings`)
        .send({ phone: { enabled: false } }),
      request(app.getHttpServer())
        .post(`${api}/users/${"000000000000000000000001"}/approve`)
        .send({ shopId: makeShopId() }),
      request(app.getHttpServer())
        .post(`${api}/users/${"000000000000000000000001"}/reject`)
        .send({}),
    ])
      await call
        .set("Authorization", `Bearer ${shopToken}`)
        .expect(403)
        .expect((r) => expect(r.body.error.code).toBe("AUTH_FORBIDDEN"));
  });

  it("rejects PLATFORM roles and approval privilege escalation", async () => {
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
    await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration("platform-role-target@chowk.test"))
      .expect(202);
    const pending = await connection
      .collection("users")
      .findOne({ email: "platform-role-target@chowk.test" });
    await request(app.getHttpServer())
      .post(`${api}/users/${pending!._id}/approve`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ shopId: makeShopId(), roleIds: [platformRole.body.data.id] })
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
        email: "narrow-approver@chowk.test",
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
      .send({ shopId: makeShopId(), roleIds: [shopRoleId] })
      .expect(403)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_FORBIDDEN"));
  });

  it("rejects unknown settings keys and phone registration when disabled", async () => {
    await request(app.getHttpServer())
      .patch(`${api}/settings`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ unknown: true })
      .expect(422);
    const withPhone = await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: "phone-switch-admin@chowk.test",
        password: "PhonePassword123!",
        name: "Phone User",
        phone: "+9779800000022",
      })
      .expect(201);
    await request(app.getHttpServer())
      .patch(`${api}/settings`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ phone: { enabled: false } })
      .expect(200);
    await request(app.getHttpServer())
      .post(`${api}/auth/register`)
      .send(registration("reg-phone@chowk.test", "+9779800000099"))
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe("PHONE_DISABLED"));
    await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: "phone-switch-blocked@chowk.test",
        password: "PhonePassword123!",
        name: "Blocked Phone",
        phone: "+9779800000033",
      })
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe("PHONE_DISABLED"));
    await request(app.getHttpServer())
      .patch(`${api}/users/${withPhone.body.data.id}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ phone: "+9779800000044" })
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe("PHONE_DISABLED"));
    await request(app.getHttpServer())
      .post(`${api}/auth/login`)
      .send({ identifier: "9841234567", password: "wrong-password" })
      .expect(401)
      .expect((r) => expect(r.body.error.code).toBe("AUTH_INVALID_CREDENTIALS"));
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
