import type { NestExpressApplication } from "@nestjs/platform-express";
import request from "supertest";
import {
  createTestApp,
  TEST_SUPERADMIN_EMAIL,
  TEST_SUPERADMIN_PASSWORD,
} from "../helpers/create-test-app";
import { loginAs } from "../helpers/factories";

jest.setTimeout(30_000);
describe("shops, catalog isolation, and public API (e2e)", () => {
  let app: NestExpressApplication,
    api: string,
    superToken: string,
    shopA: string,
    shopB: string,
    slugA: string,
    adminToken: string;
  beforeAll(async () => {
    const ctx = await createTestApp();
    app = ctx.app;
    api = ctx.apiPath;
    superToken = (await loginAs(app, api, TEST_SUPERADMIN_EMAIL, TEST_SUPERADMIN_PASSWORD))
      .accessToken;
    const a = await request(app.getHttpServer())
      .post(`${api}/shops`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        slug: "e2e-shop-a",
        name: { en: "A", ne: "क" },
        templateType: "MENU_QR",
        businessType: "RESTAURANT",
        admin: { name: "A Admin", email: "a-admin@chowk.test", password: "ShopAdmin123!" },
      })
      .expect(201);
    const b = await request(app.getHttpServer())
      .post(`${api}/shops`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        slug: "e2e-shop-b",
        name: { en: "B", ne: "ख" },
        templateType: "TRACKING",
        businessType: "GARAGE",
      })
      .expect(201);
    shopA = a.body.data._id;
    shopB = b.body.data._id;
    slugA = "e2e-shop-a";
    adminToken = (await loginAs(app, api, "a-admin@chowk.test", "ShopAdmin123!")).accessToken;
  });
  afterAll(async () => {
    if (app) await app.close();
  });

  it("shop admins cannot manage platform shops and only access their own catalog", async () => {
    const me = await request(app.getHttpServer())
      .get(`${api}/auth/me`)
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
    expect(me.body.data.user.shopId).toBe(shopA);
    expect(me.body.data.effectivePermissions).toEqual(
      expect.arrayContaining([
        "catalog:read",
        "catalog:create",
        "catalog:update",
        "catalog:delete",
        "shop-profile:read",
        "shop-profile:update",
      ]),
    );
    await request(app.getHttpServer())
      .post(`${api}/shops`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({})
      .expect(403);
    await request(app.getHttpServer())
      .patch(`${api}/shops/${shopA}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({})
      .expect(403);
    await request(app.getHttpServer())
      .delete(`${api}/shops/${shopA}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(403);
    await request(app.getHttpServer())
      .get(`${api}/shops/${shopB}/categories`)
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(404)
      .expect((r) => expect(r.body.error.code).toBe("SHOP_NOT_FOUND"));
    await request(app.getHttpServer())
      .post(`${api}/shops/${shopB}/categories`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: { en: "x", ne: "x" } })
      .expect(404);
    const cat = await request(app.getHttpServer())
      .post(`${api}/shops/${shopA}/categories`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: { en: "Momo", ne: "मोमो" } })
      .expect(201);
    await request(app.getHttpServer())
      .patch(`${api}/shops/${shopA}/categories/${cat.body.data._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ sortOrder: 2 })
      .expect(200);
    const otherCat = await request(app.getHttpServer())
      .post(`${api}/shops/${shopB}/categories`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ name: { en: "Other", ne: "अन्य" } })
      .expect(201);
    const item = await request(app.getHttpServer())
      .post(`${api}/shops/${shopA}/items`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        categoryId: cat.body.data._id,
        name: { en: "Veg Momo", ne: "वेज मोमो" },
        price: 250,
        featured: true,
        shopId: shopB,
      })
      .expect(422);
    expect(item.body.error.code).toBe("COMMON_VALIDATION_FAILED");
    await request(app.getHttpServer())
      .post(`${api}/shops/${shopA}/items`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        categoryId: cat.body.data._id,
        name: { en: "Veg Momo", ne: "वेज मोमो" },
        price: 250,
        featured: true,
      })
      .expect(201);
    await request(app.getHttpServer())
      .post(`${api}/shops/${shopA}/items/bulk`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send([
        { name: { en: "Chicken Momo", ne: "चिकेन मोमो" }, price: 300 },
        ...Array.from({ length: 9 }, (_, i) => ({
          name: { en: `Featured ${i}`, ne: `विशेष ${i}` },
          featured: true,
        })),
      ])
      .expect(201);
    await request(app.getHttpServer())
      .post(`${api}/shops/${shopA}/items`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ name: { en: "Sold out", ne: "सकियो" }, available: false })
      .expect(201);
    const ownItem = await request(app.getHttpServer())
      .get(`${api}/shops/${shopA}/items`)
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
    const itemId = ownItem.body.data[0]._id;
    expect(ownItem.body.data.some((x: any) => x.categoryId === cat.body.data._id)).toBe(true);
    await request(app.getHttpServer())
      .get(`${api}/shops/${shopA}/items?featured=true&available=true&q=Veg&page=1&limit=5`)
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
    await request(app.getHttpServer())
      .delete(`${api}/shops/${shopA}/categories/${cat.body.data._id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(409);
    await request(app.getHttpServer())
      .patch(`${api}/shops/${shopA}/items/${itemId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ categoryId: otherCat.body.data._id })
      .expect(404)
      .expect((r) => expect(r.body.error.code).toBe("CATALOG_CATEGORY_NOT_FOUND"));
    for (const action of [
      request(app.getHttpServer()).get(`${api}/shops/${shopB}/items`),
      request(app.getHttpServer())
        .post(`${api}/shops/${shopB}/items`)
        .send({ name: { en: "x", ne: "x" } }),
      request(app.getHttpServer())
        .post(`${api}/shops/${shopB}/items/bulk`)
        .send([{ name: { en: "x", ne: "x" } }]),
      request(app.getHttpServer())
        .patch(`${api}/shops/${shopB}/items/${itemId}`)
        .send({ name: { en: "moved", ne: "moved" } }),
      request(app.getHttpServer()).delete(`${api}/shops/${shopB}/items/${itemId}`),
      request(app.getHttpServer())
        .patch(`${api}/shops/${shopB}/categories/${cat.body.data._id}`)
        .send({ name: { en: "moved", ne: "moved" } }),
      request(app.getHttpServer()).delete(`${api}/shops/${shopB}/categories/${cat.body.data._id}`),
    ])
      await action
        .set("Authorization", `Bearer ${adminToken}`)
        .expect(404)
        .expect((r) => expect(r.body.error.code).toBe("SHOP_NOT_FOUND"));
    await request(app.getHttpServer())
      .get(`${api}/shops/${shopB}/items`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(200);
    await request(app.getHttpServer())
      .patch(`${api}/shops/${shopA}/items/${itemId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ featured: false })
      .expect(200);
    await request(app.getHttpServer())
      .delete(`${api}/shops/${shopA}/items/${itemId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .expect(200);
  });

  it("allows shop profile edits but rejects platform-owned profile fields", async () => {
    await request(app.getHttpServer())
      .patch(`${api}/shop`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        about: { en: "Welcome", ne: "स्वागत" },
        contact: {
          phone: "9841234567",
          whatsapp: "9841234568",
          email: "shop@test.example",
        },
        location: {
          address: { en: "Kathmandu", ne: "काठमाडौं" },
          mapUrl: "https://maps.google.com",
          lat: 27.7,
          lng: 85.3,
        },
        openingHours: [{ day: 0, open: "09:00", close: "17:00", closed: false }],
        social: {
          facebook: "https://facebook.com/shop",
          instagram: "https://instagram.com/shop",
          tiktok: "https://tiktok.com/@shop",
          website: "https://shop.test",
        },
      })
      .expect(200);
    for (const field of ["slug", "status", "templateType", "businessType"]) {
      const body: any = {};
      body[field] = field === "status" ? "SUSPENDED" : "changed";
      await request(app.getHttpServer())
        .patch(`${api}/shop`)
        .set("Authorization", `Bearer ${adminToken}`)
        .send(body)
        .expect(422);
    }
  });

  it("serves whitelisted active shop payloads without authentication and hides inactive shops", async () => {
    const res = await request(app.getHttpServer()).get(`${api}/public/shops/${slugA}`).expect(200);
    expect(res.headers["cache-control"]).toBe("public, max-age=30, stale-while-revalidate=60");
    expect(Object.keys(res.body.data).sort()).toEqual(
      [
        "about",
        "openingHours",
        "businessType",
        "defaultLanguage",
        "enabledLanguages",
        "featuredItems",
        "name",
        "slug",
        "templateType",
        "contact",
        "location",
        "social",
      ].sort(),
    );
    expect(Object.keys(res.body.data.contact).sort()).toEqual(["email", "phone", "whatsapp"]);
    expect(Object.keys(res.body.data.location).sort()).toEqual(["address", "lat", "lng", "mapUrl"]);
    expect(Object.keys(res.body.data.openingHours[0]).sort()).toEqual(
      ["day", "open", "close", "closed"].sort(),
    );
    expect(res.body.data.featuredItems.length).toBeLessThanOrEqual(8);
    for (const item of res.body.data.featuredItems) {
      expect(
        Object.keys(item).every((key: string) =>
          ["name", "description", "price", "imageUrl", "featured", "tags", "sortOrder"].includes(
            key,
          ),
        ),
      ).toBe(true);
      expect(Object.keys(item)).toEqual(
        expect.arrayContaining(["name", "featured", "tags", "sortOrder"]),
      );
    }
    const catalog = await request(app.getHttpServer())
      .get(`${api}/public/shops/${slugA}/catalog`)
      .expect(200);
    expect(Object.keys(catalog.body.data).sort()).toEqual(["categories", "items"]);
    for (const category of catalog.body.data.categories) {
      expect(Object.keys(category).sort()).toEqual(["id", "name", "sortOrder"]);
    }
    for (const item of catalog.body.data.items) {
      expect(
        Object.keys(item).every((key: string) =>
          [
            "id",
            "categoryId",
            "name",
            "description",
            "price",
            "imageUrl",
            "available",
            "featured",
            "sortOrder",
            "tags",
          ].includes(key),
        ),
      ).toBe(true);
      expect(Object.keys(item)).toEqual(
        expect.arrayContaining([
          "id",
          "categoryId",
          "name",
          "available",
          "featured",
          "sortOrder",
          "tags",
        ]),
      );
    }
    expect(
      catalog.body.data.items.every(
        (i: any) =>
          i.available === true && !Object.hasOwn(i, "shopId") && !Object.hasOwn(i, "createdAt"),
      ),
    ).toBe(true);
    await request(app.getHttpServer())
      .get(`${api}/public/shops/unknown-e2e-shop`)
      .expect(404)
      .expect((r) => expect(r.body.error.code).toBe("SHOP_NOT_FOUND"));
  });

  it("rejects bad, reserved, taken, immutable, and GENERAL-admin shop requests", async () => {
    const create = (slug: string, extra: any = {}) =>
      request(app.getHttpServer())
        .post(`${api}/shops`)
        .set("Authorization", `Bearer ${superToken}`)
        .send({
          slug,
          name: { en: "test", ne: "परीक्षण" },
          templateType: "TRACKING",
          businessType: "GARAGE",
          ...extra,
        });
    await create("Bad Slug").expect(422);
    await create("admin")
      .expect(422)
      .expect((r) => expect(r.body.error.code).toBe("SHOP_SLUG_RESERVED"));
    await create(slugA)
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe("SHOP_SLUG_TAKEN"));
    await create("e2e-general-admin", {
      templateType: "GENERAL",
      businessType: "KIRANA",
      admin: { name: "No", email: "no@chowk.test", password: "ShopAdmin123!" },
    })
      .expect(422)
      .expect((r) => expect(r.body.error.code).toBe("SHOP_ADMIN_NOT_ALLOWED"));
    await request(app.getHttpServer())
      .patch(`${api}/shops/${shopA}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ templateType: "TRACKING" })
      .expect(422);
    await create("e2e-duplicate-admin", {
      admin: { name: "Dup", email: "a-admin@chowk.test", password: "ShopAdmin123!" },
    })
      .expect(409)
      .expect((r) => expect(r.body.error.code).toBe("USER_EMAIL_TAKEN"));
    const shop = await request(app.getHttpServer())
      .get(`${api}/shops?limit=100`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(200);
    expect(shop.body.data.some((x: any) => x.slug === "e2e-duplicate-admin")).toBe(false);
  });

  it("requires real non-GENERAL shops for user scope assignments", async () => {
    await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: "missing-shop-user@chowk.test",
        password: "ValidPassword123!",
        name: "Missing",
        shopId: "65f1a2b3c4d5e6f7a8b9c0d2",
      })
      .expect(404)
      .expect((r) => expect(r.body.error.code).toBe("SHOP_NOT_FOUND"));
    const general = await request(app.getHttpServer())
      .post(`${api}/shops`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        slug: "e2e-general-shop",
        name: { en: "General", ne: "सामान्य" },
        templateType: "GENERAL",
        businessType: "KIRANA",
      })
      .expect(201);
    await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: "general-shop-user@chowk.test",
        password: "ValidPassword123!",
        name: "General",
        shopId: general.body.data._id,
      })
      .expect(422)
      .expect((r) => expect(r.body.error.code).toBe("SHOP_ADMIN_NOT_ALLOWED"));
    const created = await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: "scoped-shop-user@chowk.test",
        password: "ValidPassword123!",
        name: "Scoped",
        shopId: shopB,
      })
      .expect(201);
    await request(app.getHttpServer())
      .patch(`${api}/users/${created.body.data.id}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ shopId: general.body.data._id })
      .expect(422)
      .expect((r) => expect(r.body.error.code).toBe("SHOP_ADMIN_NOT_ALLOWED"));
    const pending = await request(app.getHttpServer())
      .post(`${api}/users`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({
        email: "approve-shop-scope@chowk.test",
        password: "ValidPassword123!",
        name: "Pending",
        status: "PENDING",
      })
      .expect(201);
    await request(app.getHttpServer())
      .post(`${api}/users/${pending.body.data.id}/approve`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ shopId: "65f1a2b3c4d5e6f7a8b9c0d2" })
      .expect(404)
      .expect((r) => expect(r.body.error.code).toBe("SHOP_NOT_FOUND"));
    await request(app.getHttpServer())
      .post(`${api}/users/${pending.body.data.id}/approve`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ shopId: general.body.data._id })
      .expect(422)
      .expect((r) => expect(r.body.error.code).toBe("SHOP_ADMIN_NOT_ALLOWED"));
    await request(app.getHttpServer())
      .post(`${api}/users/${pending.body.data.id}/approve`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ shopId: shopB })
      .expect(200);
  });

  it("enforces bulk limits and makes inactive shop errors indistinguishable", async () => {
    await request(app.getHttpServer())
      .post(`${api}/shops/${shopA}/items/bulk`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send(Array.from({ length: 201 }, (_, i) => ({ name: { en: `i${i}`, ne: `i${i}` } })))
      .expect(422);
    const unknown = await request(app.getHttpServer())
      .get(`${api}/public/shops/never-exists`)
      .expect(404);
    await request(app.getHttpServer())
      .patch(`${api}/shops/${shopA}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ status: "DRAFT" })
      .expect(200);
    const draft = await request(app.getHttpServer())
      .get(`${api}/public/shops/${slugA}`)
      .expect(404);
    const normalized = (body: any) => {
      const copy = JSON.parse(JSON.stringify(body));
      delete copy.error.requestId;
      return copy;
    };
    expect(normalized(draft.body)).toEqual(normalized(unknown.body));
    await request(app.getHttpServer())
      .patch(`${api}/shops/${shopA}`)
      .set("Authorization", `Bearer ${superToken}`)
      .send({ status: "SUSPENDED" })
      .expect(200);
    const suspended = await request(app.getHttpServer())
      .get(`${api}/public/shops/${slugA}`)
      .expect(404);
    expect(normalized(suspended.body)).toEqual(normalized(unknown.body));
    await request(app.getHttpServer())
      .delete(`${api}/shops/${shopA}`)
      .set("Authorization", `Bearer ${superToken}`)
      .expect(200);
    const deleted = await request(app.getHttpServer())
      .get(`${api}/public/shops/${slugA}`)
      .expect(404);
    expect(normalized(deleted.body)).toEqual(normalized(unknown.body));
  });
});
