import { z } from "zod";

export const envSchema = z
  .object({
    NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
    PORT: z.coerce.number().int().min(1).max(65535).default(3001),
    MONGODB_URI: z.string().url(),
    MONGODB_URI_TEST: z.string().url().optional(),
    WEB_ORIGIN: z.string().url(),
    TRUST_PROXY: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
    JWT_ACCESS_SECRET: z.string().min(32),
    JWT_REFRESH_SECRET: z.string().min(32),
    ACCESS_TOKEN_TTL: z.string().min(1).default("15m"),
    REFRESH_TOKEN_TTL: z.string().min(1).default("7d"),
    SUPERADMIN_EMAIL: z.string().email(),
    SUPERADMIN_PASSWORD: z.string().min(12),
    COOKIE_SECURE: z.enum(["true", "false"]).optional(),
    SWAGGER_ENABLED: z.enum(["true", "false"]).optional(),
    SMS_PROVIDER: z.enum(["disabled", "console", "memory"]).default("disabled"),
    SMS_DAILY_LIMIT: z.coerce.number().int().min(1).default(200),
    OTP_SECRET: z.string().min(32).optional(),
    OTP_TTL: z.string().min(1).default("10m"),
    OTP_MAX_ATTEMPTS: z.coerce.number().int().min(1).default(5),
    OTP_RESEND_COOLDOWN: z.string().min(1).default("60s"),
    OTP_MAX_SENDS_PER_HOUR: z.coerce.number().int().min(1).default(5),
    TRACKIT_API_URL: z.string().url().optional(),
    TRACKIT_ENCRYPTION_KEY: z.string().min(32).optional(),
  })
  .transform((env) => ({
    ...env,
    COOKIE_SECURE:
      env.COOKIE_SECURE !== undefined
        ? env.COOKIE_SECURE === "true"
        : env.NODE_ENV === "production",
    SWAGGER_ENABLED:
      env.SWAGGER_ENABLED !== undefined
        ? env.SWAGGER_ENABLED === "true"
        : env.NODE_ENV !== "production",
  }))
  .superRefine((env, ctx) => {
    if (env.JWT_ACCESS_SECRET === env.JWT_REFRESH_SECRET) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["JWT_REFRESH_SECRET"],
        message: "JWT_REFRESH_SECRET must differ from JWT_ACCESS_SECRET",
      });
    }
    if (env.SMS_PROVIDER === "console" && env.NODE_ENV !== "development") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["SMS_PROVIDER"],
        message: "console SMS_PROVIDER is only allowed in development",
      });
    }
    if (env.SMS_PROVIDER === "memory" && env.NODE_ENV !== "test") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["SMS_PROVIDER"],
        message: "memory SMS_PROVIDER is only allowed in test",
      });
    }
    if (env.NODE_ENV === "production" && env.SMS_PROVIDER !== "disabled") {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["SMS_PROVIDER"],
        message: "production requires SMS_PROVIDER=disabled",
      });
    }
    if (env.SMS_PROVIDER !== "disabled" && !env.OTP_SECRET) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["OTP_SECRET"],
        message: "OTP_SECRET is required when SMS_PROVIDER is not disabled",
      });
    }
    if (
      env.OTP_SECRET !== undefined &&
      (env.OTP_SECRET === env.JWT_ACCESS_SECRET || env.OTP_SECRET === env.JWT_REFRESH_SECRET)
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["OTP_SECRET"],
        message: "OTP_SECRET must differ from JWT secrets",
      });
    }
  });

export type AppConfig = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): AppConfig {
  return envSchema.parse(config);
}

export function shouldWarnSwaggerInProduction(config: AppConfig): boolean {
  return config.NODE_ENV === "production" && config.SWAGGER_ENABLED;
}
