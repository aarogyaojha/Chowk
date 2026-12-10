import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Connection } from "mongoose";
import { execFileSync } from "node:child_process";
import { RoleScope, TemplateType, UserStatus, SYSTEM_ROLE_SLUGS } from "@chowk/shared";
import { SeedService } from "../../src/seed/seed.service";
import { ShopsService } from "../../src/shops/shops.service";
import { createTestApp } from "../helpers/create-test-app";

jest.setTimeout(30_000);
describe("shops and catalog Mongo integration", () => {
  let app: NestExpressApplication, connection: Connection, shops: ShopsService, seed: SeedService;
  beforeAll(async () => {
    const ctx = await createTestApp();
    app = ctx.app;
    connection = ctx.connection;
    shops = app.get(ShopsService);
    seed = app.get(SeedService);
  });
  afterAll(async () => {
    await app.close();
  });
  const data = (slug: string) => ({
    slug,
    name: { en: slug, ne: "पसल" },
    templateType: TemplateType.TRACKING,
    businessType: "GARAGE",
  });

  it("enforces a unique live slug and allows reuse after soft deletion", async () => {
    const shopModel = connection.model("Shop");
    await shopModel.create(data("int-reusable"));
    await expect(shopModel.create(data("int-reusable"))).rejects.toMatchObject({ code: 11000 });
    await shopModel.updateOne({ slug: "int-reusable" }, { $set: { deletedAt: new Date() } });
    await expect(shopModel.create(data("int-reusable"))).resolves.toBeTruthy();
  });

  it("disables shop users and revokes their refresh tokens on delete", async () => {
    const shop = await connection.model("Shop").create(data("int-delete"));
    const user = await connection.model("User").create({
      email: "int-delete@chowk.test",
      name: "Shop admin",
      passwordHash: "hash",
      shopId: shop._id,
      status: UserStatus.ACTIVE,
    });
    await connection.model("RefreshToken").create({
      userId: user._id,
      tokenHash: "int-refresh-token",
      familyId: "int-family",
      expiresAt: new Date(Date.now() + 60_000),
      revokedAt: null,
    });
    await shops.remove(shop._id.toString());
    expect(((await connection.collection("users").findOne({ _id: user._id })) as any).status).toBe(
      UserStatus.DISABLED,
    );
    expect(
      ((await connection.collection("refreshTokens").findOne({ userId: user._id })) as any)
        .revokedAt,
    ).toBeTruthy();
  });

  it("merges the default shop_admin permissions into an existing role", async () => {
    const role = (await connection
      .collection("roles")
      .findOne({ slug: SYSTEM_ROLE_SLUGS.SHOP_ADMIN, scope: RoleScope.SHOP })) as any;
    await connection
      .collection("roles")
      .updateOne({ _id: role._id }, { $set: { permissions: ["admin:custom"] } });
    await seed.seed();
    const merged = (await connection.collection("roles").findOne({ _id: role._id })) as any;
    expect(merged.permissions).toEqual(
      expect.arrayContaining([
        "admin:custom",
        "catalog:read",
        "catalog:create",
        "catalog:update",
        "catalog:delete",
        "shop-profile:read",
        "shop-profile:update",
      ]),
    );
  });

  it("creates the required schema indexes", async () => {
    const shopIndexes = await connection.collection("shops").indexes();
    const categoryIndexes = await connection.collection("catalogCategories").indexes();
    const itemIndexes = await connection.collection("catalogItems").indexes();
    expect(
      shopIndexes.some(
        (i) => i.unique && JSON.stringify(i.key) === '{"slug":1}' && i.partialFilterExpression,
      ),
    ).toBe(true);
    expect(
      categoryIndexes.some((i) => JSON.stringify(i.key) === '{"shopId":1,"sortOrder":1}'),
    ).toBe(true);
    expect(
      itemIndexes.some(
        (i) => JSON.stringify(i.key) === '{"shopId":1,"categoryId":1,"sortOrder":1}',
      ),
    ).toBe(true);
  });

  it("keeps demo seed counts unchanged across two runs", async () => {
    const env = { ...process.env, NODE_ENV: "test", MONGODB_URI: process.env.MONGODB_URI_TEST };
    execFileSync("pnpm", ["--filter", "@chowk/api", "seed:demo"], {
      cwd: process.cwd(),
      env,
      encoding: "utf8",
    });
    const counts = async () => ({
      shops: await connection
        .collection("shops")
        .countDocuments({ slug: { $in: ["ram-kirana", "himal-kitchen", "speedy-garage"] } }),
      categories: await connection.collection("catalogCategories").countDocuments({}),
      items: await connection.collection("catalogItems").countDocuments({}),
      admins: await connection.collection("users").countDocuments({
        email: { $in: ["admin@himal-kitchen.chowk.test", "admin@speedy-garage.chowk.test"] },
      }),
    });
    const first = await counts();
    execFileSync("pnpm", ["--filter", "@chowk/api", "seed:demo"], {
      cwd: process.cwd(),
      env,
      encoding: "utf8",
    });
    expect(await counts()).toEqual(first);
  });
});
