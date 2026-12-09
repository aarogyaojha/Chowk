import type { NestExpressApplication } from "@nestjs/platform-express";
import { getConnectionToken } from "@nestjs/mongoose";
import { Test } from "@nestjs/testing";
import * as jwt from "jsonwebtoken";
import type { Connection } from "mongoose";
import { Types } from "mongoose";
import request from "supertest";
import { API_PREFIX, API_VERSION, RoleScope, UserStatus } from "@chowk/shared";
import { configureApp } from "../src/bootstrap";
import { validateEnv } from "../src/config";

const TEST_MONGO_URI = process.env.MONGODB_URI_TEST ?? "mongodb://localhost:27017/chowk_test";
const ACCESS_SECRET = "e2e-access-secret-at-least-32-chars-long";
const REFRESH_SECRET = "e2e-refresh-secret-at-least-32-chars-long";
const SUPERADMIN_EMAIL = "superadmin@chowk.test";
const SUPERADMIN_PASSWORD = "SuperadminPassword123!";

describe("Auth & RBAC (e2e)", () => {
  let app: NestExpressApplication;
  let connection: Connection;
  const apiPath = `/${API_PREFIX}/${API_VERSION}`;

  beforeAll(async () => {
    process.env.NODE_ENV = "test";
    process.env.PORT = "3001";
    process.env.MONGODB_URI = TEST_MONGO_URI;
    process.env.MONGODB_URI_TEST = TEST_MONGO_URI;
    process.env.WEB_ORIGIN = "http://localhost:3000";
    process.env.TRUST_PROXY = "false";
    process.env.JWT_ACCESS_SECRET = ACCESS_SECRET;
    process.env.JWT_REFRESH_SECRET = REFRESH_SECRET;
    process.env.ACCESS_TOKEN_TTL = "15m";
    process.env.REFRESH_TOKEN_TTL = "7d";
    process.env.SUPERADMIN_EMAIL = SUPERADMIN_EMAIL;
    process.env.SUPERADMIN_PASSWORD = SUPERADMIN_PASSWORD;
    process.env.COOKIE_SECURE = "false";

    const { AppModule } = await import("../src/app.module");
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication<NestExpressApplication>();
    configureApp(app, validateEnv(process.env));

    connection = moduleRef.get<Connection>(getConnectionToken());
    await connection.dropDatabase();

    await app.init();
    await app.listen(0);
  });

  afterAll(async () => {
    await app.close();
  });

  it("returns 401 AUTH_UNAUTHENTICATED without token and AUTH_TOKEN_EXPIRED for expired token", async () => {
    const noTokenRes = await request(app.getHttpServer()).get(`${apiPath}/users`).expect(401);
    expect(noTokenRes.body).toEqual({
      success: false,
      error: {
        code: "AUTH_UNAUTHENTICATED",
        message: "Authentication required",
        requestId: noTokenRes.headers["x-request-id"],
      },
    });

    const expiredToken = jwt.sign(
      { sub: new Types.ObjectId().toString(), shopId: null, jti: "expired-jti" },
      ACCESS_SECRET,
      { expiresIn: -10 },
    );
    const expiredRes = await request(app.getHttpServer())
      .get(`${apiPath}/users`)
      .set("Authorization", `Bearer ${expiredToken}`)
      .expect(401);
    expect(expiredRes.body.error.code).toBe("AUTH_TOKEN_EXPIRED");
  });

  it("returns identical error bodies for unknown email and wrong password", async () => {
    const wrongPassRes = await request(app.getHttpServer())
      .post(`${apiPath}/auth/login`)
      .send({ identifier: SUPERADMIN_EMAIL, password: "WrongPassword123!" })
      .expect(401);

    const unknownEmailRes = await request(app.getHttpServer())
      .post(`${apiPath}/auth/login`)
      .send({ identifier: "nobody@chowk.test", password: "WrongPassword123!" })
      .expect(401);

    expect(wrongPassRes.body.error.code).toBe("AUTH_INVALID_CREDENTIALS");
    expect(unknownEmailRes.body.error.code).toBe("AUTH_INVALID_CREDENTIALS");
    expect(wrongPassRes.body.error.message).toBe(unknownEmailRes.body.error.message);
  });

  it("logs in superadmin, returns /auth/me, rotates refresh token, and detects reuse", async () => {
    const loginRes = await request(app.getHttpServer())
      .post(`${apiPath}/auth/login`)
      .send({ identifier: SUPERADMIN_EMAIL, password: SUPERADMIN_PASSWORD })
      .expect(200);

    expect(loginRes.body.success).toBe(true);
    expect(loginRes.body.data.accessToken).toBeTruthy();
    expect(loginRes.body.data.user.passwordHash).toBeUndefined();
    expect(loginRes.body.data.effectivePermissions).toEqual(["*"]);

    const setCookies = loginRes.headers["set-cookie"] as unknown as string[];
    expect(setCookies).toBeDefined();
    const firstCookie = setCookies[0]!;
    expect(firstCookie).toContain("HttpOnly");
    expect(firstCookie).toContain("SameSite=Lax");

    const meRes = await request(app.getHttpServer())
      .get(`${apiPath}/auth/me`)
      .set("Authorization", `Bearer ${loginRes.body.data.accessToken}`)
      .expect(200);
    expect(meRes.body.data.user.email).toBe(SUPERADMIN_EMAIL);
    expect(meRes.body.data.effectivePermissions).toEqual(["*"]);

    const refreshRes = await request(app.getHttpServer())
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", firstCookie)
      .expect(200);
    expect(refreshRes.body.data.accessToken).toBeTruthy();
    const secondCookie = (refreshRes.headers["set-cookie"] as unknown as string[])[0]!;
    expect(secondCookie).not.toBe(firstCookie);

    const reuseRes = await request(app.getHttpServer())
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", firstCookie)
      .expect(401);
    expect(reuseRes.body.error.code).toBe("AUTH_REFRESH_INVALID");

    const revokedFamilyRes = await request(app.getHttpServer())
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", secondCookie)
      .expect(401);
    expect(revokedFamilyRes.body.error.code).toBe("AUTH_REFRESH_INVALID");
  });

  it("enforces role CRUD, system role protection, and assigned-role delete block", async () => {
    const loginRes = await request(app.getHttpServer())
      .post(`${apiPath}/auth/login`)
      .send({ identifier: SUPERADMIN_EMAIL, password: SUPERADMIN_PASSWORD })
      .expect(200);
    const token = loginRes.body.data.accessToken as string;

    const permsRes = await request(app.getHttpServer())
      .get(`${apiPath}/permissions`)
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    expect(Array.isArray(permsRes.body.data)).toBe(true);
    expect(permsRes.body.data.some((p: { key: string }) => p.key === "users:read")).toBe(true);

    const rolesRes = await request(app.getHttpServer())
      .get(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
    const superadminRole = rolesRes.body.data.find(
      (r: { slug: string }) => r.slug === "superadmin",
    );
    const shopAdminRole = rolesRes.body.data.find((r: { slug: string }) => r.slug === "shop_admin");
    expect(superadminRole).toBeDefined();
    expect(shopAdminRole).toBeDefined();

    await request(app.getHttpServer())
      .patch(`${apiPath}/roles/${superadminRole.id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ description: "hacked" })
      .expect(403);

    await request(app.getHttpServer())
      .delete(`${apiPath}/roles/${shopAdminRole.id}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(403);

    await request(app.getHttpServer())
      .post(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Bad Shop Role",
        slug: "bad-shop-role",
        scope: RoleScope.SHOP,
        permissions: ["shops:delete"],
      })
      .expect(422);

    const createRoleRes = await request(app.getHttpServer())
      .post(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "Shop Manager",
        slug: "shop-manager",
        scope: RoleScope.SHOP,
        permissions: [
          "users:read",
          "users:create",
          "users:assign-roles",
          "users:assign-permissions",
        ],
      })
      .expect(201);
    const roleId = createRoleRes.body.data.id as string;

    await request(app.getHttpServer())
      .patch(`${apiPath}/roles/${roleId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ description: "Manages shop staff" })
      .expect(200);

    await request(app.getHttpServer())
      .delete(`${apiPath}/roles/${roleId}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(200);
  });

  it("enforces shop isolation, escalation prevention, disabled user, and last superadmin protection", async () => {
    const loginRes = await request(app.getHttpServer())
      .post(`${apiPath}/auth/login`)
      .send({ identifier: SUPERADMIN_EMAIL, password: SUPERADMIN_PASSWORD })
      .expect(200);
    const superToken = loginRes.body.data.accessToken as string;
    const superUserId = loginRes.body.data.user.id as string;

    // Last superadmin protection
    await request(app.getHttpServer())
      .patch(`${apiPath}/users/${superUserId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ status: UserStatus.DISABLED })
      .expect(403);

    await request(app.getHttpServer())
      .delete(`${apiPath}/users/${superUserId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(403);

    await request(app.getHttpServer())
      .put(`${apiPath}/users/${superUserId}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ roleIds: [] })
      .expect(403);

    // Create shop manager role + platform role
    const shopRoleRes = await request(app.getHttpServer())
      .post(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        name: "Shop Staff Admin",
        slug: "shop-staff-admin",
        scope: RoleScope.SHOP,
        permissions: [
          "users:read",
          "users:create",
          "users:assign-roles",
          "users:assign-permissions",
        ],
      })
      .expect(201);
    const shopRoleId = shopRoleRes.body.data.id as string;

    const platformRoleRes = await request(app.getHttpServer())
      .post(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        name: "Platform Viewer",
        slug: "platform-viewer",
        scope: RoleScope.PLATFORM,
        permissions: ["shops:read"],
      })
      .expect(201);
    const platformRoleId = platformRoleRes.body.data.id as string;

    const shopAId = new Types.ObjectId().toString();
    const shopBId = new Types.ObjectId().toString();

    const shopAdminARes = await request(app.getHttpServer())
      .post(`${apiPath}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: "shopa@chowk.test",
        phone: "9841234567",
        password: "ShopPassword123!",
        name: "Shop A Admin",
        shopId: shopAId,
        roleIds: [shopRoleId],
      })
      .expect(201);
    expect(shopAdminARes.body.data.phone).toBe("+9779841234567");

    const shopAdminBRes = await request(app.getHttpServer())
      .post(`${apiPath}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: "shopb@chowk.test",
        password: "ShopPassword123!",
        name: "Shop B Admin",
        shopId: shopBId,
        roleIds: [shopRoleId],
      })
      .expect(201);
    const shopBUserId = shopAdminBRes.body.data.id as string;

    // Cannot delete role while assigned to users
    await request(app.getHttpServer())
      .delete(`${apiPath}/roles/${shopRoleId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(409);

    // Login as Shop A admin
    const shopALogin = await request(app.getHttpServer())
      .post(`${apiPath}/auth/login`)
      .send({ identifier: "9841234567", password: "ShopPassword123!" })
      .expect(200);
    const shopAToken = shopALogin.body.data.accessToken as string;

    // Shop A admin cannot read Shop B user
    await request(app.getHttpServer())
      .get(`${apiPath}/users/${shopBUserId}`)
      .set("Authorization", `Bearer ${shopAToken}`)
      .expect(403);

    // Shop A admin list only sees Shop A users
    const listRes = await request(app.getHttpServer())
      .get(`${apiPath}/users?shopId=${shopBId}`)
      .set("Authorization", `Bearer ${shopAToken}`)
      .expect(200);
    expect(listRes.body.data.every((u: { shopId: string }) => u.shopId === shopAId)).toBe(true);

    // Shop A admin cannot create roles (lacks roles:create)
    await request(app.getHttpServer())
      .post(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${shopAToken}`)
      .send({ name: "X", slug: "x-role", scope: RoleScope.SHOP, permissions: [] })
      .expect(403);

    // Create a user under Shop A as Shop A admin
    const staffRes = await request(app.getHttpServer())
      .post(`${apiPath}/users`)
      .set("Authorization", `Bearer ${shopAToken}`)
      .send({
        email: "staffa@chowk.test",
        password: "StaffPassword123!",
        name: "Staff A",
        shopId: shopBId, // ignored; forced to shopAId
        roleIds: [],
      })
      .expect(201);
    expect(staffRes.body.data.shopId).toBe(shopAId);
    const staffId = staffRes.body.data.id as string;

    // Shop A admin cannot assign PLATFORM role
    await request(app.getHttpServer())
      .put(`${apiPath}/users/${staffId}/roles`)
      .set("Authorization", `Bearer ${shopAToken}`)
      .send({ roleIds: [platformRoleId] })
      .expect(422);

    // Shop A admin cannot escalate (grant users:delete which they don't have)
    await request(app.getHttpServer())
      .put(`${apiPath}/users/${staffId}/permissions`)
      .set("Authorization", `Bearer ${shopAToken}`)
      .send({ grant: ["users:delete"], deny: [] })
      .expect(403);

    // Disabled user cannot login
    await request(app.getHttpServer())
      .patch(`${apiPath}/users/${staffId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ status: UserStatus.DISABLED })
      .expect(200);

    const disabledLoginRes = await request(app.getHttpServer())
      .post(`${apiPath}/auth/login`)
      .send({ identifier: "staffa@chowk.test", password: "StaffPassword123!" })
      .expect(403);
    expect(disabledLoginRes.body.error.code).toBe("AUTH_ACCOUNT_DISABLED");
  });
});
