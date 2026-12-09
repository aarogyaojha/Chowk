import type { NestExpressApplication } from "@nestjs/platform-express";
import request from "supertest";
import { createTestApp } from "../helpers/create-test-app";

jest.setTimeout(30_000);

describe("Swagger docs routes (e2e)", () => {
  describe("when SWAGGER_ENABLED is true", () => {
    let app: NestExpressApplication;
    let apiPath: string;

    beforeAll(async () => {
      const ctx = await createTestApp({ enableSwagger: true });
      app = ctx.app;
      apiPath = ctx.apiPath;
    });

    afterAll(async () => {
      await app.close();
    });

    it("serves Swagger UI HTML at /api/v1/docs with relaxed CSP", async () => {
      const res = await request(app.getHttpServer()).get(`${apiPath}/docs/`).expect(200);
      expect(res.headers["content-type"]).toContain("text/html");
      expect(res.text).toContain("swagger-ui");
      expect(res.headers["content-security-policy"]).toContain("'unsafe-inline'");
    });

    it("serves valid OpenAPI JSON at /api/v1/docs-json", async () => {
      const res = await request(app.getHttpServer()).get(`${apiPath}/docs-json`).expect(200);
      expect(res.body.openapi).toMatch(/^3\.0\./);
      expect(res.body.paths).toBeDefined();
      expect(Object.keys(res.body.paths).length).toBeGreaterThan(0);
    });

    it("keeps strict CSP on API routes such as /api/v1/health", async () => {
      const res = await request(app.getHttpServer()).get(`${apiPath}/health`).expect(200);
      expect(res.headers["content-security-policy"]).toContain("script-src 'self';");
      expect(res.headers["content-security-policy"]).not.toContain(
        "script-src 'self' 'unsafe-inline'",
      );
    });
  });

  describe("when SWAGGER_ENABLED is false", () => {
    let app: NestExpressApplication;
    let apiPath: string;

    beforeAll(async () => {
      const ctx = await createTestApp({ enableSwagger: false, dropDatabase: false });
      app = ctx.app;
      apiPath = ctx.apiPath;
    });

    afterAll(async () => {
      await app.close();
    });

    it("returns standard 404 envelope for /api/v1/docs", async () => {
      const res = await request(app.getHttpServer()).get(`${apiPath}/docs`).expect(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("COMMON_NOT_FOUND");
    });

    it("returns standard 404 envelope for /api/v1/docs-json", async () => {
      const res = await request(app.getHttpServer()).get(`${apiPath}/docs-json`).expect(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe("COMMON_NOT_FOUND");
    });
  });
});
