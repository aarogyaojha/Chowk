import { Logger } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";
import * as jwt from "jsonwebtoken";
import { type Connection, Types } from "mongoose";
import request from "supertest";
import { JWT_ALGORITHM, JWT_AUDIENCE, JWT_ISSUER, RoleScope, UserStatus } from "@chowk/shared";
import { SeedService } from "../../src/seed/seed.service";
import {
  createTestApp,
  TEST_ACCESS_SECRET,
  TEST_SUPERADMIN_EMAIL,
  TEST_SUPERADMIN_PASSWORD,
} from "../helpers/create-test-app";
import { buildRolePayload, loginAs } from "../helpers/factories";

jest.setTimeout(30_000);

describe("Auth & RBAC (e2e)", () => {
  let app: NestExpressApplication | undefined;
  let connection: Connection;
  let apiPath: string;
  let superToken: string;
  let superUserId: string;
  let shopAId: string;
  let shopBId: string;
  let shopStaffAdminRoleId: string;
  let platformViewerRoleId: string;
  let shopAToken: string;
  let shopBUserId: string;
  let shopAStaffId: string;
  let platformLimitedToken: string;

  beforeAll(async () => {
    const ctx = await createTestApp();
    app = ctx.app;
    connection = ctx.connection;
    apiPath = ctx.apiPath;

    const superLogin = await loginAs(app, apiPath, TEST_SUPERADMIN_EMAIL, TEST_SUPERADMIN_PASSWORD);
    superToken = superLogin.accessToken;
    superUserId = superLogin.user.id;

    const shopRoleRes = await request(app.getHttpServer())
      .post(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .send(
        buildRolePayload({
          name: "Shop Staff Admin",
          slug: "shop-staff-admin",
          scope: RoleScope.SHOP,
          permissions: [
            "users:read",
            "users:create",
            "users:assign-roles",
            "users:assign-permissions",
          ],
        }),
      )
      .expect(201);
    shopStaffAdminRoleId = shopRoleRes.body.data.id as string;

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
    platformViewerRoleId = platformRoleRes.body.data.id as string;

    const shopPayload = (slug: string) => ({
      slug,
      name: { en: slug, ne: slug },
      templateType: "TRACKING",
      businessType: "GARAGE",
    });
    const shopARes = await request(app.getHttpServer())
      .post(`${apiPath}/shops`)
      .set("Authorization", `Bearer ${superToken}`)
      .send(shopPayload("rbac-shop-a"))
      .expect(201);
    const shopBRes = await request(app.getHttpServer())
      .post(`${apiPath}/shops`)
      .set("Authorization", `Bearer ${superToken}`)
      .send(shopPayload("rbac-shop-b"))
      .expect(201);
    shopAId = shopARes.body.data._id as string;
    shopBId = shopBRes.body.data._id as string;

    const shopAdminARes = await request(app.getHttpServer())
      .post(`${apiPath}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: "shopa@chowk.test",
        phone: "9841234567",
        password: "ShopPassword123!",
        name: "Shop A Admin",
        shopId: shopAId,
        roleIds: [shopStaffAdminRoleId],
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
        roleIds: [shopStaffAdminRoleId],
      })
      .expect(201);
    shopBUserId = shopAdminBRes.body.data.id as string;

    const shopALogin = await request(app.getHttpServer())
      .post(`${apiPath}/auth/login`)
      .send({ identifier: "9841234567", password: "ShopPassword123!" })
      .expect(200);
    shopAToken = shopALogin.body.data.accessToken as string;

    const shopAStaffRes = await request(app.getHttpServer())
      .post(`${apiPath}/users`)
      .set("Authorization", `Bearer ${shopAToken}`)
      .send({
        email: "staffa-target@chowk.test",
        password: "StaffPassword123!",
        name: "Staff A Target",
        roleIds: [],
      })
      .expect(201);
    shopAStaffId = shopAStaffRes.body.data.id as string;

    await request(app.getHttpServer())
      .post(`${apiPath}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: "platform-limited@chowk.test",
        password: "LimitedPassword123!",
        name: "Platform Limited",
        shopId: null,
        roleIds: [platformViewerRoleId],
        grantedPermissions: ["users:assign-permissions"],
      })
      .expect(201);

    const limitedLogin = await request(app.getHttpServer())
      .post(`${apiPath}/auth/login`)
      .send({ identifier: "platform-limited@chowk.test", password: "LimitedPassword123!" })
      .expect(200);
    platformLimitedToken = limitedLogin.body.data.accessToken as string;
  });

  afterAll(async () => {
    await app?.close();
  });

  it("returns 401 AUTH_UNAUTHENTICATED without token and AUTH_TOKEN_EXPIRED for expired token", async () => {
    const server = app!.getHttpServer();
    const noTokenRes = await request(server).get(`${apiPath}/users`).expect(401);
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
      TEST_ACCESS_SECRET,
      { expiresIn: -10 },
    );
    const expiredRes = await request(server)
      .get(`${apiPath}/users`)
      .set("Authorization", `Bearer ${expiredToken}`)
      .expect(401);
    expect(expiredRes.body).toEqual({
      success: false,
      error: {
        code: "AUTH_TOKEN_EXPIRED",
        message: "Authentication token expired",
        requestId: expiredRes.headers["x-request-id"],
      },
    });
  });

  it("returns identical error bodies for unknown email and wrong password", async () => {
    const server = app!.getHttpServer();
    const wrongPassRes = await request(server)
      .post(`${apiPath}/auth/login`)
      .send({ identifier: TEST_SUPERADMIN_EMAIL, password: "WrongPassword123!" })
      .expect(401);

    const unknownEmailRes = await request(server)
      .post(`${apiPath}/auth/login`)
      .send({ identifier: "nobody@chowk.test", password: "WrongPassword123!" })
      .expect(401);

    expect(wrongPassRes.body.error.code).toBe("AUTH_INVALID_CREDENTIALS");
    expect(unknownEmailRes.body.error.code).toBe("AUTH_INVALID_CREDENTIALS");
    expect(wrongPassRes.body.error.message).toBe(unknownEmailRes.body.error.message);
  });

  it("logs in superadmin, returns /auth/me, rotates refresh token, and detects reuse", async () => {
    const server = app!.getHttpServer();
    const loginRes = await request(server)
      .post(`${apiPath}/auth/login`)
      .send({ identifier: TEST_SUPERADMIN_EMAIL, password: TEST_SUPERADMIN_PASSWORD })
      .expect(200);

    expect(loginRes.body.success).toBe(true);
    expect(loginRes.body.data.accessToken).toBeTruthy();
    expect(loginRes.body.data.user.passwordHash).toBeUndefined();
    expect(loginRes.body.data.effectivePermissions).toEqual(["*"]);

    const setCookies = loginRes.headers["set-cookie"] as unknown as string[];
    const firstCookie = setCookies[0]!;
    expect(firstCookie).toContain("HttpOnly");
    expect(firstCookie).toContain("SameSite=Lax");

    const meRes = await request(server)
      .get(`${apiPath}/auth/me`)
      .set("Authorization", `Bearer ${loginRes.body.data.accessToken}`)
      .expect(200);
    expect(meRes.body.data.user.email).toBe(TEST_SUPERADMIN_EMAIL);
    expect(meRes.body.data.effectivePermissions).toEqual(["*"]);

    const refreshRes = await request(server)
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", firstCookie)
      .expect(200);
    expect(refreshRes.body.data.accessToken).toBeTruthy();
    const secondCookie = (refreshRes.headers["set-cookie"] as unknown as string[])[0]!;
    expect(secondCookie).not.toBe(firstCookie);

    const reuseRes = await request(server)
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", firstCookie)
      .expect(401);
    expect(reuseRes.body.error.code).toBe("AUTH_REFRESH_INVALID");

    const revokedFamilyRes = await request(server)
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", secondCookie)
      .expect(401);
    expect(revokedFamilyRes.body.error.code).toBe("AUTH_REFRESH_INVALID");
  });

  it("enforces role CRUD, system role protection, and assigned-role delete block", async () => {
    const server = app!.getHttpServer();
    const permsRes = await request(server)
      .get(`${apiPath}/permissions`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(200);
    expect(permsRes.body.data.some((p: { key: string }) => p.key === "users:read")).toBe(true);

    const rolesRes = await request(server)
      .get(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(200);
    const superadminRole = rolesRes.body.data.find(
      (r: { slug: string }) => r.slug === "superadmin",
    );
    const shopAdminRole = rolesRes.body.data.find((r: { slug: string }) => r.slug === "shop_admin");

    await request(server)
      .patch(`${apiPath}/roles/${superadminRole.id}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ description: "hacked" })
      .expect(403);

    await request(server)
      .delete(`${apiPath}/roles/${shopAdminRole.id}`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(403);

    await request(server)
      .delete(`${apiPath}/roles/${shopStaffAdminRoleId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(409);

    await request(server)
      .post(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        name: "Bad Shop Role",
        slug: "bad-shop-role",
        scope: RoleScope.SHOP,
        permissions: ["shops:delete"],
      })
      .expect(422);

    const createRoleRes = await request(server)
      .post(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        name: "Shop Manager",
        slug: "shop-manager",
        scope: RoleScope.SHOP,
        permissions: ["users:read", "users:create"],
      })
      .expect(201);
    const roleId = createRoleRes.body.data.id as string;

    await request(server)
      .patch(`${apiPath}/roles/${roleId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ description: "Manages shop staff" })
      .expect(200);

    await request(server)
      .delete(`${apiPath}/roles/${roleId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(200);
  });

  it("shop admin A cannot read a user of shop B", async () => {
    const res = await request(app!.getHttpServer())
      .get(`${apiPath}/users/${shopBUserId}`)
      .set("Authorization", `Bearer ${shopAToken}`)
      .expect(403);

    expect(res.body).toEqual({
      success: false,
      error: {
        code: "AUTH_FORBIDDEN",
        message: "Action is not permitted",
        requestId: res.headers["x-request-id"],
      },
    });
  });

  it("shop admin A cannot create a user with shop B's shopId in the body", async () => {
    const res = await request(app!.getHttpServer())
      .post(`${apiPath}/users`)
      .set("Authorization", `Bearer ${shopAToken}`)
      .send({
        email: "forced-shopa@chowk.test",
        password: "StaffPassword123!",
        name: "Forced Shop A Staff",
        shopId: shopBId,
        roleIds: [],
      })
      .expect(201);

    expect(res.body.success).toBe(true);
    expect(res.body.data.shopId).toBe(shopAId);
  });

  it("shop admin cannot assign a PLATFORM role", async () => {
    const res = await request(app!.getHttpServer())
      .put(`${apiPath}/users/${shopAStaffId}/roles`)
      .set("Authorization", `Bearer ${shopAToken}`)
      .send({ roleIds: [platformViewerRoleId] })
      .expect(422);

    expect(res.body).toEqual({
      success: false,
      error: {
        code: "USER_SCOPE_INVALID",
        message: "User scope configuration is invalid",
        requestId: res.headers["x-request-id"],
      },
    });
  });

  it("user cannot assign a permission they do not hold (escalation)", async () => {
    const shopEscRes = await request(app!.getHttpServer())
      .put(`${apiPath}/users/${shopAStaffId}/permissions`)
      .set("Authorization", `Bearer ${shopAToken}`)
      .send({ grant: ["users:delete"], deny: [] })
      .expect(403);

    expect(shopEscRes.body).toEqual({
      success: false,
      error: {
        code: "AUTH_FORBIDDEN",
        message: "Action is not permitted",
        requestId: shopEscRes.headers["x-request-id"],
      },
    });

    const platformEscRes = await request(app!.getHttpServer())
      .put(`${apiPath}/users/${shopAStaffId}/permissions`)
      .set("Authorization", `Bearer ${platformLimitedToken}`)
      .send({ grant: ["users:delete"], deny: [] })
      .expect(403);

    expect(platformEscRes.body.error.code).toBe("AUTH_FORBIDDEN");
  });

  it("disabled user cannot log in, and an existing refresh token for a disabled user is rejected", async () => {
    const server = app!.getHttpServer();
    const createRes = await request(server)
      .post(`${apiPath}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: "to-disable@chowk.test",
        password: "DisablePassword123!",
        name: "To Disable",
        shopId: shopAId,
        roleIds: [],
      })
      .expect(201);
    const userId = createRes.body.data.id as string;

    const loginRes = await request(server)
      .post(`${apiPath}/auth/login`)
      .send({ identifier: "to-disable@chowk.test", password: "DisablePassword123!" })
      .expect(200);
    const refreshCookie = (loginRes.headers["set-cookie"] as unknown as string[])[0]!;

    await request(server)
      .patch(`${apiPath}/users/${userId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ status: UserStatus.DISABLED })
      .expect(200);

    const disabledLoginRes = await request(server)
      .post(`${apiPath}/auth/login`)
      .send({ identifier: "to-disable@chowk.test", password: "DisablePassword123!" })
      .expect(403);
    expect(disabledLoginRes.body).toEqual({
      success: false,
      error: {
        code: "AUTH_ACCOUNT_DISABLED",
        message: "Account is disabled",
        requestId: disabledLoginRes.headers["x-request-id"],
      },
    });

    const refreshRes = await request(server)
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", refreshCookie)
      .expect(401);
    expect(refreshRes.body).toEqual({
      success: false,
      error: {
        code: "AUTH_REFRESH_INVALID",
        message: "Refresh token is invalid",
        requestId: refreshRes.headers["x-request-id"],
      },
    });
  });

  it("last active superadmin cannot be disabled, deleted or stripped of the role", async () => {
    const server = app!.getHttpServer();

    const disableRes = await request(server)
      .patch(`${apiPath}/users/${superUserId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ status: UserStatus.DISABLED })
      .expect(403);
    expect(disableRes.body.error.code).toBe("AUTH_FORBIDDEN");
    expect(disableRes.body.success).toBe(false);
    expect(disableRes.body.error.requestId).toBe(disableRes.headers["x-request-id"]);

    const deleteRes = await request(server)
      .delete(`${apiPath}/users/${superUserId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(403);
    expect(deleteRes.body.error.code).toBe("AUTH_FORBIDDEN");
    expect(deleteRes.body.success).toBe(false);

    const stripRes = await request(server)
      .put(`${apiPath}/users/${superUserId}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ roleIds: [] })
      .expect(403);
    expect(stripRes.body.error.code).toBe("AUTH_FORBIDDEN");
    expect(stripRes.body.success).toBe(false);
  });

  it("rejects JWT signed with HS384, alg none, or wrong issuer/audience as AUTH_UNAUTHENTICATED", async () => {
    const server = app!.getHttpServer();
    const basePayload = { sub: superUserId, shopId: null, jti: "bad-jwt" };

    const hs384Token = jwt.sign(basePayload, TEST_ACCESS_SECRET, {
      algorithm: "HS384",
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      expiresIn: "5m",
    });
    const hs384Res = await request(server)
      .get(`${apiPath}/auth/me`)
      .set("Authorization", `Bearer ${hs384Token}`)
      .expect(401);
    expect(hs384Res.body.error.code).toBe("AUTH_UNAUTHENTICATED");

    const noneHeader = Buffer.from(JSON.stringify({ alg: "none", typ: "JWT" })).toString(
      "base64url",
    );
    const nonePayload = Buffer.from(
      JSON.stringify({ ...basePayload, iss: JWT_ISSUER, aud: JWT_AUDIENCE }),
    ).toString("base64url");
    const noneToken = `${noneHeader}.${nonePayload}.`;
    const noneRes = await request(server)
      .get(`${apiPath}/auth/me`)
      .set("Authorization", `Bearer ${noneToken}`)
      .expect(401);
    expect(noneRes.body.error.code).toBe("AUTH_UNAUTHENTICATED");

    const wrongIssToken = jwt.sign(basePayload, TEST_ACCESS_SECRET, {
      algorithm: JWT_ALGORITHM,
      issuer: "wrong-issuer",
      audience: JWT_AUDIENCE,
      expiresIn: "5m",
    });
    const wrongIssRes = await request(server)
      .get(`${apiPath}/auth/me`)
      .set("Authorization", `Bearer ${wrongIssToken}`)
      .expect(401);
    expect(wrongIssRes.body.error.code).toBe("AUTH_UNAUTHENTICATED");
  });

  it("blocks non-superadmin actor from adding unheld permissions on role create and update", async () => {
    const server = app!.getHttpServer();

    const roleMgrRoleRes = await request(server)
      .post(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        name: "Role Manager",
        slug: "role_manager_test",
        scope: RoleScope.PLATFORM,
        permissions: ["roles:read", "roles:create", "roles:update"],
      })
      .expect(201);
    const roleMgrRoleId = roleMgrRoleRes.body.data.id as string;

    const actorEmail = "role-mgr@chowk.test";
    const actorPassword = "RoleMgrPassword123!";
    await request(server)
      .post(`${apiPath}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: actorEmail,
        password: actorPassword,
        name: "Role Manager User",
        shopId: null,
        roleIds: [roleMgrRoleId],
      })
      .expect(201);

    const loginRes = await request(server)
      .post(`${apiPath}/auth/login`)
      .send({ identifier: actorEmail, password: actorPassword })
      .expect(200);
    const actorToken = loginRes.body.data.accessToken as string;

    const createEscRes = await request(server)
      .post(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${actorToken}`)
      .send({
        name: "Escalated Role",
        slug: "escalated_role_test",
        scope: RoleScope.PLATFORM,
        permissions: ["roles:read", "users:delete"],
      })
      .expect(403);
    expect(createEscRes.body.error.code).toBe("AUTH_FORBIDDEN");

    const updateSelfRoleRes = await request(server)
      .patch(`${apiPath}/roles/${roleMgrRoleId}`)
      .set("Authorization", `Bearer ${actorToken}`)
      .send({ permissions: ["roles:read", "roles:create", "roles:update", "users:delete"] })
      .expect(403);
    expect(updateSelfRoleRes.body.error.code).toBe("AUTH_FORBIDDEN");
  });

  it("prevents a user from disabling, soft-deleting, or stripping all roles from their own account", async () => {
    const server = app!.getHttpServer();

    const selfMgrRoleRes = await request(server)
      .post(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        name: "Self Manager",
        slug: "self_manager_test",
        scope: RoleScope.SHOP,
        permissions: ["users:read", "users:update", "users:delete", "users:assign-roles"],
      })
      .expect(201);
    const selfMgrRoleId = selfMgrRoleRes.body.data.id as string;

    const email = "self-lockout@chowk.test";
    const password = "SelfLockoutPassword123!";
    const createRes = await request(server)
      .post(`${apiPath}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email,
        password,
        name: "Self Lockout User",
        shopId: shopAId,
        roleIds: [selfMgrRoleId],
      })
      .expect(201);
    const userId = createRes.body.data.id as string;

    const loginRes = await request(server)
      .post(`${apiPath}/auth/login`)
      .send({ identifier: email, password })
      .expect(200);
    const token = loginRes.body.data.accessToken as string;

    const disableSelf = await request(server)
      .patch(`${apiPath}/users/${userId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: UserStatus.DISABLED })
      .expect(403);
    expect(disableSelf.body.error.code).toBe("AUTH_FORBIDDEN");

    const deleteSelf = await request(server)
      .delete(`${apiPath}/users/${userId}`)
      .set("Authorization", `Bearer ${token}`)
      .expect(403);
    expect(deleteSelf.body.error.code).toBe("AUTH_FORBIDDEN");

    const stripSelf = await request(server)
      .put(`${apiPath}/users/${userId}/roles`)
      .set("Authorization", `Bearer ${token}`)
      .send({ roleIds: [] })
      .expect(403);
    expect(stripSelf.body.error.code).toBe("AUTH_FORBIDDEN");
  });

  it("revokes all refresh tokens on password change, role change, disable, and soft delete", async () => {
    const server = app!.getHttpServer();
    const email = "revoke-target@chowk.test";
    const initialPassword = "RevokePassword123!";
    const nextPassword = "RevokePassword456!";

    const createRes = await request(server)
      .post(`${apiPath}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email,
        password: initialPassword,
        name: "Revoke Target",
        shopId: shopAId,
        roleIds: [shopStaffAdminRoleId],
      })
      .expect(201);
    const userId = createRes.body.data.id as string;

    const loginAndGetCookie = async (pw: string): Promise<string[]> => {
      const res = await request(server)
        .post(`${apiPath}/auth/login`)
        .send({ identifier: email, password: pw })
        .expect(200);
      return res.headers["set-cookie"] as unknown as string[];
    };

    const cookieAfterPw = await loginAndGetCookie(initialPassword);
    await request(server)
      .patch(`${apiPath}/users/${userId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ password: nextPassword })
      .expect(200);
    const pwRefreshRes = await request(server)
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", cookieAfterPw)
      .expect(401);
    expect(pwRefreshRes.body.error.code).toBe("AUTH_REFRESH_INVALID");

    const cookieAfterRole = await loginAndGetCookie(nextPassword);
    await request(server)
      .put(`${apiPath}/users/${userId}/roles`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ roleIds: [] })
      .expect(200);
    const roleRefreshRes = await request(server)
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", cookieAfterRole)
      .expect(401);
    expect(roleRefreshRes.body.error.code).toBe("AUTH_REFRESH_INVALID");

    const cookieBeforeDisable = await loginAndGetCookie(nextPassword);
    await request(server)
      .patch(`${apiPath}/users/${userId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ status: UserStatus.DISABLED })
      .expect(200);
    const disableRefreshRes = await request(server)
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", cookieBeforeDisable)
      .expect(401);
    expect(disableRefreshRes.body.error.code).toBe("AUTH_REFRESH_INVALID");

    await request(server)
      .patch(`${apiPath}/users/${userId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ status: UserStatus.ACTIVE })
      .expect(200);
    const cookieBeforeDelete = await loginAndGetCookie(nextPassword);
    await request(server)
      .delete(`${apiPath}/users/${userId}`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(200);
    const deleteRefreshRes = await request(server)
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", cookieBeforeDelete)
      .expect(401);
    expect(deleteRefreshRes.body.error.code).toBe("AUTH_REFRESH_INVALID");
  });

  it("rejects refresh for DISABLED and PENDING users with AUTH_ACCOUNT_DISABLED and AUTH_ACCOUNT_PENDING", async () => {
    const server = app!.getHttpServer();

    const makeUserAndLogin = async (email: string) => {
      const password = "StatusCheckPassword123!";
      const created = await request(server)
        .post(`${apiPath}/users`)
        .set("Authorization", `Bearer ${superToken}`)
        .send({ email, password, name: "Status User", shopId: shopAId, roleIds: [] })
        .expect(201);
      const loginRes = await request(server)
        .post(`${apiPath}/auth/login`)
        .send({ identifier: email, password })
        .expect(200);
      return {
        userId: created.body.data.id as string,
        cookie: loginRes.headers["set-cookie"] as unknown as string[],
      };
    };

    const disabledUser = await makeUserAndLogin("refresh-disabled@chowk.test");
    await connection
      .collection("users")
      .updateOne(
        { _id: new Types.ObjectId(disabledUser.userId) },
        { $set: { status: UserStatus.DISABLED } },
      );
    const disabledRefresh = await request(server)
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", disabledUser.cookie)
      .expect(403);
    expect(disabledRefresh.body.error.code).toBe("AUTH_ACCOUNT_DISABLED");

    const pendingUser = await makeUserAndLogin("refresh-pending@chowk.test");
    await connection
      .collection("users")
      .updateOne(
        { _id: new Types.ObjectId(pendingUser.userId) },
        { $set: { status: UserStatus.PENDING } },
      );
    const pendingRefresh = await request(server)
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", pendingUser.cookie)
      .expect(403);
    expect(pendingRefresh.body.error.code).toBe("AUTH_ACCOUNT_PENDING");
  });

  it("audit logs for user create, role create, and password change never contain passwords, hashes, or tokens", async () => {
    const logs = await connection
      .collection("auditLogs")
      .find({ action: { $in: ["USER_CREATE", "ROLE_CREATE", "USER_UPDATE"] } })
      .toArray();
    expect(logs.length).toBeGreaterThan(0);

    for (const entry of logs) {
      const serialized = JSON.stringify(entry);
      expect(serialized).not.toContain("passwordHash");
      expect(serialized).not.toContain("tokenHash");
      expect(serialized).not.toContain("RevokePassword123!");
      expect(serialized).not.toContain("RevokePassword456!");
      expect(serialized).not.toContain("$argon2");
      expect(Object.keys((entry.changes as Record<string, unknown>) ?? {})).not.toContain(
        "password",
      );
      expect(Object.keys((entry.changes as Record<string, unknown>) ?? {})).not.toContain("token");
    }
  });

  it("SeedService.seed() is idempotent, preserves existing superadmin password, and never logs the password", async () => {
    const seedService = app!.get(SeedService);
    const logSpy = jest.spyOn(Logger.prototype, "log").mockImplementation(() => undefined);

    try {
      await seedService.seed();
      await seedService.seed();

      const superadminRole = await connection.collection("roles").findOne({ slug: "superadmin" });
      expect(superadminRole).not.toBeNull();

      const superadminUsers = await connection
        .collection("users")
        .find({ roleIds: superadminRole!._id, deletedAt: null })
        .toArray();
      expect(superadminUsers).toHaveLength(1);

      await request(app!.getHttpServer())
        .post(`${apiPath}/auth/login`)
        .send({ identifier: TEST_SUPERADMIN_EMAIL, password: TEST_SUPERADMIN_PASSWORD })
        .expect(200);

      for (const call of logSpy.mock.calls) {
        expect(JSON.stringify(call)).not.toContain(TEST_SUPERADMIN_PASSWORD);
      }
    } finally {
      logSpy.mockRestore();
    }
  });
});

describe("Auth login throttle (e2e)", () => {
  let throttleApp: NestExpressApplication | undefined;
  let apiPath: string;

  beforeAll(async () => {
    const ctx = await createTestApp({ useRealThrottle: true, dropDatabase: false });
    throttleApp = ctx.app;
    apiPath = ctx.apiPath;
  });

  afterAll(async () => {
    await throttleApp?.close();
  });

  it("allows 5 failed logins then returns 429 COMMON_RATE_LIMITED on the 6th", async () => {
    const server = throttleApp!.getHttpServer();
    for (let attempt = 1; attempt <= 5; attempt += 1) {
      const res = await request(server)
        .post(`${apiPath}/auth/login`)
        .send({ identifier: TEST_SUPERADMIN_EMAIL, password: "WrongPassword123!" })
        .expect(401);
      expect(res.body.error.code).toBe("AUTH_INVALID_CREDENTIALS");
    }

    const limitedRes = await request(server)
      .post(`${apiPath}/auth/login`)
      .send({ identifier: TEST_SUPERADMIN_EMAIL, password: "WrongPassword123!" })
      .expect(429);

    expect(limitedRes.body).toEqual({
      success: false,
      error: {
        code: "COMMON_RATE_LIMITED",
        message: "Request rate exceeded",
        requestId: limitedRes.headers["x-request-id"],
      },
    });
  });
});
