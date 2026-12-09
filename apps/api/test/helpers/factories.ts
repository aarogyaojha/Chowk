import type { NestExpressApplication } from "@nestjs/platform-express";
import { Types } from "mongoose";
import request from "supertest";
import { RoleScope, UserStatus, type UserDto } from "@chowk/shared";

let counter = 0;

function nextSeq(): number {
  counter += 1;
  return counter;
}

export function makeShopId(): string {
  return new Types.ObjectId().toString();
}

export function buildUserPayload(
  overrides: Partial<{
    email: string;
    phone: string;
    password: string;
    name: string;
    status: UserStatus;
    shopId: string | null;
    roleIds: string[];
    grantedPermissions: string[];
    deniedPermissions: string[];
  }> = {},
) {
  const seq = nextSeq();
  return {
    email: `user-${seq}@chowk.test`,
    password: "UserPassword123!",
    name: `Test User ${seq}`,
    status: UserStatus.ACTIVE,
    ...overrides,
  };
}

export function buildRolePayload(
  overrides: Partial<{
    name: string;
    slug: string;
    description: string;
    scope: RoleScope;
    permissions: string[];
  }> = {},
) {
  const seq = nextSeq();
  return {
    name: `Custom Role ${seq}`,
    slug: `custom-role-${seq}`,
    scope: RoleScope.SHOP,
    permissions: ["users:read"],
    ...overrides,
  };
}

export async function loginAs(
  app: NestExpressApplication,
  apiPath: string,
  identifier: string,
  password: string,
): Promise<{ accessToken: string; user: UserDto; cookies: string[] }> {
  const response = await request(app.getHttpServer())
    .post(`${apiPath}/auth/login`)
    .send({ identifier, password })
    .expect(200);

  const rawCookies = response.headers["set-cookie"];
  const cookies = Array.isArray(rawCookies)
    ? rawCookies
    : typeof rawCookies === "string"
      ? [rawCookies]
      : [];

  return {
    accessToken: response.body.data.accessToken as string,
    user: response.body.data.user as UserDto,
    cookies,
  };
}
