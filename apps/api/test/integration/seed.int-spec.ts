import type { NestExpressApplication } from "@nestjs/platform-express";
import type { Connection } from "mongoose";
import { SYSTEM_ROLE_SLUGS } from "@chowk/shared";
import { SeedService } from "../../src/seed/seed.service";
import { createTestApp, TEST_SUPERADMIN_EMAIL } from "../helpers/create-test-app";

jest.setTimeout(30_000);

describe("SeedService (integration)", () => {
  let app: NestExpressApplication;
  let connection: Connection;
  let seedService: SeedService;

  beforeAll(async () => {
    const ctx = await createTestApp();
    app = ctx.app;
    connection = ctx.connection;
    seedService = app.get(SeedService);
  });

  afterAll(async () => {
    await app.close();
  });

  it("is idempotent when executed multiple times", async () => {
    await seedService.seed();
    await seedService.seed();

    const roles = await connection.collection("roles").find({}).toArray();
    const systemSlugs = roles.map((r) => r.slug);
    expect(systemSlugs).toContain(SYSTEM_ROLE_SLUGS.SUPERADMIN);
    expect(systemSlugs).toContain(SYSTEM_ROLE_SLUGS.SHOP_ADMIN);
    expect(roles.filter((r) => r.slug === SYSTEM_ROLE_SLUGS.SUPERADMIN)).toHaveLength(1);
    expect(roles.filter((r) => r.slug === SYSTEM_ROLE_SLUGS.SHOP_ADMIN)).toHaveLength(1);

    const superadmins = await connection
      .collection("users")
      .find({ email: TEST_SUPERADMIN_EMAIL })
      .toArray();
    expect(superadmins).toHaveLength(1);
    const settings = await connection
      .collection("platformSettings")
      .find({ _id: "platform" as never })
      .toArray();
    expect(settings).toHaveLength(1);
    expect(settings[0]).toMatchObject({
      selfRegistration: { enabled: false },
      phone: { enabled: true },
    });
  });
});
