import { z } from "zod";
export const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().min(1).max(65535).default(3001),
  MONGODB_URI: z.string().url(),
  WEB_ORIGIN: z.string().url(),
  TRUST_PROXY: z
    .enum(["true", "false"])
    .default("false")
    .transform((value) => value === "true"),
});
export type AppConfig = z.infer<typeof envSchema>;
export function validateEnv(config: Record<string, unknown>): AppConfig {
  return envSchema.parse(config);
}
