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

describe("environment SMS and OTP configuration", () => {
  const validOtpSecret = "otp-secret-at-least-32-characters-long";

  it("defaults SMS_PROVIDER to disabled across environments", () => {
    expect(validateEnv(baseConfig).SMS_PROVIDER).toBe("disabled");
    expect(validateEnv({ ...baseConfig, NODE_ENV: "production" }).SMS_PROVIDER).toBe("disabled");
  });

  it("allows console only in development and memory only in test with distinct OTP_SECRET", () => {
    expect(
      validateEnv({
        ...baseConfig,
        NODE_ENV: "development",
        SMS_PROVIDER: "console",
        OTP_SECRET: validOtpSecret,
      }).SMS_PROVIDER,
    ).toBe("console");
    expect(
      validateEnv({
        ...baseConfig,
        NODE_ENV: "test",
        SMS_PROVIDER: "memory",
        OTP_SECRET: validOtpSecret,
      }).SMS_PROVIDER,
    ).toBe("memory");
  });

  it("rejects disallowed SMS_PROVIDER and NODE_ENV combinations", () => {
    for (const [nodeEnv, provider] of [
      ["test", "console"],
      ["production", "console"],
      ["development", "memory"],
      ["production", "memory"],
    ] as const) {
      expect(() =>
        validateEnv({
          ...baseConfig,
          NODE_ENV: nodeEnv,
          SMS_PROVIDER: provider,
          OTP_SECRET: validOtpSecret,
        }),
      ).toThrow();
    }
  });

  it("requires OTP_SECRET when SMS_PROVIDER is enabled and rejects reuse of JWT secrets", () => {
    expect(() =>
      validateEnv({ ...baseConfig, NODE_ENV: "development", SMS_PROVIDER: "console" }),
    ).toThrow();
    expect(() =>
      validateEnv({
        ...baseConfig,
        NODE_ENV: "test",
        SMS_PROVIDER: "memory",
        OTP_SECRET: baseConfig.JWT_ACCESS_SECRET,
      }),
    ).toThrow();
    expect(() =>
      validateEnv({
        ...baseConfig,
        NODE_ENV: "test",
        SMS_PROVIDER: "memory",
        OTP_SECRET: baseConfig.JWT_REFRESH_SECRET,
      }),
    ).toThrow();
  });
});
