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
  });

export type AppConfig = z.infer<typeof envSchema>;

export function validateEnv(config: Record<string, unknown>): AppConfig {
  return envSchema.parse(config);
}

export function shouldWarnSwaggerInProduction(config: AppConfig): boolean {
  return config.NODE_ENV === "production" && config.SWAGGER_ENABLED;
}
