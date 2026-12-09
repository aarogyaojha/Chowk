import { shouldWarnSwaggerInProduction, validateEnv } from "./config";

const baseConfig = {
  NODE_ENV: "development",
  MONGODB_URI: "mongodb://localhost:27017/chowk_test",
  WEB_ORIGIN: "http://localhost:3000",
  JWT_ACCESS_SECRET: "development-access-secret-at-least-32-chars",
  JWT_REFRESH_SECRET: "development-refresh-secret-at-least-32-chars",
  SUPERADMIN_EMAIL: "superadmin@chowk.example",
  SUPERADMIN_PASSWORD: "DevelopmentSuperSecret123!",
};

describe("environment Swagger configuration", () => {
  it("defaults Swagger to true outside production", () => {
    expect(validateEnv(baseConfig).SWAGGER_ENABLED).toBe(true);
  });

  it("defaults Swagger to false in production", () => {
    expect(validateEnv({ ...baseConfig, NODE_ENV: "production" }).SWAGGER_ENABLED).toBe(false);
  });

  it("lets an explicit value override the environment default", () => {
    expect(
      validateEnv({ ...baseConfig, NODE_ENV: "production", SWAGGER_ENABLED: "true" })
        .SWAGGER_ENABLED,
    ).toBe(true);
  });

  it("warns only when Swagger is explicitly or implicitly enabled in production", () => {
    const enabled = validateEnv({
      ...baseConfig,
      NODE_ENV: "production",
      SWAGGER_ENABLED: "true",
    });
    const disabled = validateEnv({ ...baseConfig, NODE_ENV: "production" });
    expect(shouldWarnSwaggerInProduction(enabled)).toBe(true);
    expect(shouldWarnSwaggerInProduction(disabled)).toBe(false);
  });
});
