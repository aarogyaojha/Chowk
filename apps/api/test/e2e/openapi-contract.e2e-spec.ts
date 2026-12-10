import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import type { NestExpressApplication } from "@nestjs/platform-express";
import Ajv from "ajv";
import addFormats from "ajv-formats";
import request from "supertest";
import { MemorySmsProvider } from "../../src/sms/drivers/memory-sms.provider";
import { SMS_PROVIDER } from "../../src/sms/sms-provider.interface";
import {
  createTestApp,
  TEST_SUPERADMIN_EMAIL,
  TEST_SUPERADMIN_PASSWORD,
} from "../helpers/create-test-app";
import { loginAs } from "../helpers/factories";

jest.setTimeout(30_000);

interface OpenApiOperation {
  responses?: Record<
    string,
    {
      content?: {
        "application/json"?: {
          schema?: Record<string, unknown>;
        };
      };
    }
  >;
}

interface OpenApiSpec {
  paths: Record<string, Record<string, OpenApiOperation>>;
  components?: {
    schemas?: Record<string, unknown>;
  };
}

function resolveLocalRefs(node: unknown, root: OpenApiSpec): unknown {
  if (Array.isArray(node)) {
    return node.map((item) => resolveLocalRefs(item, root));
  }
  if (node !== null && typeof node === "object") {
    const obj = node as Record<string, unknown>;
    if (typeof obj.$ref === "string" && obj.$ref.startsWith("#/components/schemas/")) {
      const schemaName = obj.$ref.slice("#/components/schemas/".length);
      const target = root.components?.schemas?.[schemaName];
      if (!target) {
        throw new Error(`Missing schema ref: ${obj.$ref}`);
      }
      return resolveLocalRefs(target, root);
    }
    const resolved: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj)) {
      if (key === "nullable" && value === true) {
        continue;
      }
      resolved[key] = resolveLocalRefs(value, root);
    }
    if (obj.nullable === true && typeof resolved.type === "string") {
      resolved.type = [resolved.type, "null"];
    }
    return resolved;
  }
  return node;
}

describe("OpenAPI contract tests (e2e)", () => {
  let app: NestExpressApplication;
  let apiPath: string;
  let spec: OpenApiSpec;
  let ajv: Ajv;
  let accessToken: string;
  let refreshCookies: string[];

  beforeAll(async () => {
    const specPath = resolve(__dirname, "..", "..", "..", "..", "docs", "openapi.json");
    spec = JSON.parse(readFileSync(specPath, "utf8")) as OpenApiSpec;
    ajv = new Ajv({ allErrors: true, strict: false });
    addFormats(ajv);

    const ctx = await createTestApp();
    app = ctx.app;
    apiPath = ctx.apiPath;

    const login = await loginAs(app, apiPath, TEST_SUPERADMIN_EMAIL, TEST_SUPERADMIN_PASSWORD);
    accessToken = login.accessToken;
    refreshCookies = login.cookies;
  });

  afterAll(async () => {
    await app.close();
  });

  function assertMatchesContract(
    pathKey: string,
    method: "get" | "post" | "patch" | "delete",
    status: number,
    body: unknown,
  ): void {
    const rawSchema =
      spec.paths[pathKey]?.[method]?.responses?.[String(status)]?.content?.["application/json"]
        ?.schema;
    expect(rawSchema).toBeDefined();
    const schema = resolveLocalRefs(rawSchema!, spec) as Record<string, unknown>;
    const validate = ajv.compile(schema);
    const valid = validate(body);
    if (!valid) {
      throw new Error(
        `Contract mismatch for ${method.toUpperCase()} ${pathKey} (${status}): ${ajv.errorsText(validate.errors)}`,
      );
    }
  }

  function assertFailsContract(
    pathKey: string,
    method: "get" | "post",
    status: number,
    body: unknown,
  ): void {
    const rawSchema =
      spec.paths[pathKey]?.[method]?.responses?.[String(status)]?.content?.["application/json"]
        ?.schema;
    expect(rawSchema).toBeDefined();
    const schema = resolveLocalRefs(rawSchema!, spec) as Record<string, unknown>;
    const validate = ajv.compile(schema);
    expect(validate(body)).toBe(false);
  }

  it("validates POST /auth/login (200)", async () => {
    const res = await request(app.getHttpServer())
      .post(`${apiPath}/auth/login`)
      .send({ identifier: TEST_SUPERADMIN_EMAIL, password: TEST_SUPERADMIN_PASSWORD })
      .expect(200);
    assertMatchesContract("/auth/login", "post", 200, res.body);
  });

  it("validates GET /auth/me (200)", async () => {
    const res = await request(app.getHttpServer())
      .get(`${apiPath}/auth/me`)
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    assertMatchesContract("/auth/me", "get", 200, res.body);
  });

  it("validates POST /auth/refresh (200)", async () => {
    const res = await request(app.getHttpServer())
      .post(`${apiPath}/auth/refresh`)
      .set("Cookie", refreshCookies)
      .expect(200);
    assertMatchesContract("/auth/refresh", "post", 200, res.body);
  });

  it("validates GET /users (200 paginated)", async () => {
    const res = await request(app.getHttpServer())
      .get(`${apiPath}/users`)
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    assertMatchesContract("/users", "get", 200, res.body);
  });

  it("validates GET /roles (200)", async () => {
    const res = await request(app.getHttpServer())
      .get(`${apiPath}/roles`)
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    assertMatchesContract("/roles", "get", 200, res.body);
  });

  it("validates GET /permissions (200)", async () => {
    const res = await request(app.getHttpServer())
      .get(`${apiPath}/permissions`)
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    assertMatchesContract("/permissions", "get", 200, res.body);
  });

  it("validates GET /health (200)", async () => {
    const res = await request(app.getHttpServer()).get(`${apiPath}/health`).expect(200);
    assertMatchesContract("/health", "get", 200, res.body);
  });

  it("validates settings, registration, approval, rejection, and their public shapes", async () => {
    const publicSettings = await request(app.getHttpServer())
      .get(`${apiPath}/settings/public`)
      .expect(200);
    assertMatchesContract("/settings/public", "get", 200, publicSettings.body);
    const settings = await request(app.getHttpServer())
      .get(`${apiPath}/settings`)
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    assertMatchesContract("/settings", "get", 200, settings.body);
    const updated = await request(app.getHttpServer())
      .patch(`${apiPath}/settings`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ selfRegistration: { enabled: true } })
      .expect(200);
    assertMatchesContract("/settings", "patch", 200, updated.body);
    const registered = await request(app.getHttpServer())
      .post(`${apiPath}/auth/register`)
      .send({
        name: "Contract Merchant",
        email: "contract-merchant@chowk.test",
        password: "ContractPassword123!",
      })
      .expect(202);
    assertMatchesContract("/auth/register", "post", 202, registered.body);
    const pendingList = await request(app.getHttpServer())
      .get(`${apiPath}/users?status=PENDING`)
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    const pendingId = (pendingList.body.data as Array<{ id: string; email: string }>).find(
      (user) => user.email === "contract-merchant@chowk.test",
    )!.id;
    const contractShop = await request(app.getHttpServer())
      .post(`${apiPath}/shops`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        slug: "contract-shop",
        name: { en: "Contract", ne: "सम्झौता" },
        templateType: "TRACKING",
        businessType: "GARAGE",
      })
      .expect(201);
    const approved = await request(app.getHttpServer())
      .post(`${apiPath}/users/${pendingId}/approve`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ shopId: contractShop.body.data._id })
      .expect(200);
    assertMatchesContract("/users/{id}/approve", "post", 200, approved.body);
    await request(app.getHttpServer())
      .post(`${apiPath}/auth/register`)
      .send({
        name: "Contract Reject",
        email: "contract-reject@chowk.test",
        password: "ContractPassword123!",
      })
      .expect(202);
    const rejectionList = await request(app.getHttpServer())
      .get(`${apiPath}/users?status=PENDING`)
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    const rejectionId = (rejectionList.body.data as Array<{ id: string; email: string }>).find(
      (user) => user.email === "contract-reject@chowk.test",
    )!.id;
    const rejected = await request(app.getHttpServer())
      .post(`${apiPath}/users/${rejectionId}/reject`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({})
      .expect(200);
    assertMatchesContract("/users/{id}/reject", "post", 200, rejected.body);
  });

  it("validates phone verification send and confirm responses (200)", async () => {
    const smsProvider = app.get<MemorySmsProvider>(SMS_PROVIDER);
    smsProvider.clear();

    await request(app.getHttpServer())
      .patch(`${apiPath}/settings`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ phone: { enabled: true }, sms: { enabled: true } })
      .expect(200);

    await request(app.getHttpServer())
      .post(`${apiPath}/users`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        email: "contract-otp@chowk.test",
        password: "ContractPassword123!",
        name: "Contract OTP",
        phone: "+9779806660001",
      })
      .expect(201);
    const login = await loginAs(app, apiPath, "contract-otp@chowk.test", "ContractPassword123!");

    const sendRes = await request(app.getHttpServer())
      .post(`${apiPath}/auth/phone/verification/send`)
      .set("Authorization", `Bearer ${login.accessToken}`)
      .expect(200);
    assertMatchesContract("/auth/phone/verification/send", "post", 200, sendRes.body);

    const code = smsProvider.sent[0]!.message.match(/\b(\d{6})\b/)![1]!;
    const confirmRes = await request(app.getHttpServer())
      .post(`${apiPath}/auth/phone/verification/confirm`)
      .set("Authorization", `Bearer ${login.accessToken}`)
      .send({ code })
      .expect(200);
    assertMatchesContract("/auth/phone/verification/confirm", "post", 200, confirmRes.body);
  });

  it("rejects incomplete phone verification send response shapes", () => {
    assertFailsContract("/auth/phone/verification/send", "post", 200, {
      success: true,
      data: { sent: true },
    });
  });

  it("validates 401 error response on GET /auth/me", async () => {
    const res = await request(app.getHttpServer()).get(`${apiPath}/auth/me`).expect(401);
    assertMatchesContract("/auth/me", "get", 401, res.body);
  });

  it("validates 422 validation error response on POST /auth/login", async () => {
    const res = await request(app.getHttpServer())
      .post(`${apiPath}/auth/login`)
      .send({})
      .expect(422);
    assertMatchesContract("/auth/login", "post", 422, res.body);
  });

  it("rejects missing required fields in the POST /auth/login 200 response", () => {
    assertFailsContract("/auth/login", "post", 200, {
      effectivePermissions: [],
    });
  });

  it("rejects incomplete public settings response shapes", () => {
    assertFailsContract("/settings/public", "get", 200, {
      success: true,
      data: { selfRegistrationEnabled: true },
    });
  });

  it("rejects wrong property types in the GET /auth/me 200 response", () => {
    assertFailsContract("/auth/me", "get", 200, {
      effectivePermissions: "users:read",
      user: null,
    });
  });

  it("rejects wrong enum values in the GET /health 200 response", () => {
    assertFailsContract("/health", "get", 200, {
      status: "ok",
      uptime: 12.345,
      mongo: "unknown",
    });
  });

  it("validates shop, profile, catalog, and public endpoint response contracts", async () => {
    const createdShop = await request(app.getHttpServer())
      .post(`${apiPath}/shops`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({
        slug: "contract-catalog-shop",
        name: { en: "Contract shop", ne: "सम्झौता पसल" },
        templateType: "MENU_QR",
        businessType: "RESTAURANT",
        admin: {
          name: "Contract admin",
          email: "contract-shop-admin@chowk.test",
          password: "ContractPassword123!",
        },
      })
      .expect(201);
    assertMatchesContract("/shops", "post", 201, createdShop.body);
    const shopId = createdShop.body.data._id as string;
    const shopLogin = await loginAs(
      app,
      apiPath,
      "contract-shop-admin@chowk.test",
      "ContractPassword123!",
    );
    const shopToken = shopLogin.accessToken;
    const listedShops = await request(app.getHttpServer())
      .get(`${apiPath}/shops`)
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    assertMatchesContract("/shops", "get", 200, listedShops.body);
    const readShop = await request(app.getHttpServer())
      .get(`${apiPath}/shops/${shopId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    assertMatchesContract("/shops/{id}", "get", 200, readShop.body);
    const updatedShop = await request(app.getHttpServer())
      .patch(`${apiPath}/shops/${shopId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .send({ about: { en: "About", ne: "बारेमा" } })
      .expect(200);
    assertMatchesContract("/shops/{id}", "patch", 200, updatedShop.body);
    const profile = await request(app.getHttpServer())
      .get(`${apiPath}/shop`)
      .set("Authorization", `Bearer ${shopToken}`)
      .expect(200);
    assertMatchesContract("/shop", "get", 200, profile.body);
    const profileUpdate = await request(app.getHttpServer())
      .patch(`${apiPath}/shop`)
      .set("Authorization", `Bearer ${shopToken}`)
      .send({ welcome: { en: "Welcome", ne: "स्वागत" } })
      .expect(200);
    assertMatchesContract("/shop", "patch", 200, profileUpdate.body);
    const category = await request(app.getHttpServer())
      .post(`${apiPath}/shops/${shopId}/categories`)
      .set("Authorization", `Bearer ${shopToken}`)
      .send({ name: { en: "Momo", ne: "मोमो" } })
      .expect(201);
    assertMatchesContract("/shops/{shopId}/categories", "post", 201, category.body);
    const categoryId = category.body.data._id as string;
    const categoryList = await request(app.getHttpServer())
      .get(`${apiPath}/shops/${shopId}/categories`)
      .set("Authorization", `Bearer ${shopToken}`)
      .expect(200);
    assertMatchesContract("/shops/{shopId}/categories", "get", 200, categoryList.body);
    const categoryPatch = await request(app.getHttpServer())
      .patch(`${apiPath}/shops/${shopId}/categories/${categoryId}`)
      .set("Authorization", `Bearer ${shopToken}`)
      .send({ sortOrder: 2 })
      .expect(200);
    assertMatchesContract("/shops/{shopId}/categories/{id}", "patch", 200, categoryPatch.body);
    const item = await request(app.getHttpServer())
      .post(`${apiPath}/shops/${shopId}/items`)
      .set("Authorization", `Bearer ${shopToken}`)
      .send({ categoryId, name: { en: "Veg Momo", ne: "तरकारी मोमो" }, price: 250 })
      .expect(201);
    assertMatchesContract("/shops/{shopId}/items", "post", 201, item.body);
    const itemId = item.body.data._id as string;
    const itemList = await request(app.getHttpServer())
      .get(`${apiPath}/shops/${shopId}/items`)
      .set("Authorization", `Bearer ${shopToken}`)
      .expect(200);
    assertMatchesContract("/shops/{shopId}/items", "get", 200, itemList.body);
    const bulk = await request(app.getHttpServer())
      .post(`${apiPath}/shops/${shopId}/items/bulk`)
      .set("Authorization", `Bearer ${shopToken}`)
      .send([{ name: { en: "Chicken Momo", ne: "कुखुराको मोमो" } }])
      .expect(201);
    assertMatchesContract("/shops/{shopId}/items/bulk", "post", 201, bulk.body);
    const itemPatch = await request(app.getHttpServer())
      .patch(`${apiPath}/shops/${shopId}/items/${itemId}`)
      .set("Authorization", `Bearer ${shopToken}`)
      .send({ featured: true })
      .expect(200);
    assertMatchesContract("/shops/{shopId}/items/{id}", "patch", 200, itemPatch.body);
    const publicProfile = await request(app.getHttpServer())
      .get(`${apiPath}/public/shops/contract-catalog-shop`)
      .expect(200);
    assertMatchesContract("/public/shops/{slug}", "get", 200, publicProfile.body);
    const publicCatalog = await request(app.getHttpServer())
      .get(`${apiPath}/public/shops/contract-catalog-shop/catalog`)
      .expect(200);
    assertMatchesContract("/public/shops/{slug}/catalog", "get", 200, publicCatalog.body);
    const itemDelete = await request(app.getHttpServer())
      .delete(`${apiPath}/shops/${shopId}/items/${itemId}`)
      .set("Authorization", `Bearer ${shopToken}`)
      .expect(200);
    assertMatchesContract("/shops/{shopId}/items/{id}", "delete", 200, itemDelete.body);
    const categoryDelete = await request(app.getHttpServer())
      .delete(`${apiPath}/shops/${shopId}/categories/${categoryId}`)
      .set("Authorization", `Bearer ${shopToken}`)
      .expect(200);
    assertMatchesContract("/shops/{shopId}/categories/{id}", "delete", 200, categoryDelete.body);
    const deleteShop = await request(app.getHttpServer())
      .delete(`${apiPath}/shops/${shopId}`)
      .set("Authorization", `Bearer ${accessToken}`)
      .expect(200);
    assertMatchesContract("/shops/{id}", "delete", 200, deleteShop.body);
  });

  it("rejects incomplete public shop contract shapes", () => {
    assertFailsContract("/public/shops/{slug}", "get", 200, {
      success: true,
      data: { businessType: "OTHER" },
    });
  });
});
