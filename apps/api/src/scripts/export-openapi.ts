import "reflect-metadata";
import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { NestFactory } from "@nestjs/core";
import { buildOpenApiDocument } from "../swagger";

function ensurePreviewEnv(): void {
  const defaults: Record<string, string> = {
    NODE_ENV: "development",
    PORT: "3001",
    MONGODB_URI: "mongodb://localhost:27017/chowk_preview",
    WEB_ORIGIN: "http://localhost:3000",
    TRUST_PROXY: "false",
    JWT_ACCESS_SECRET: "preview-access-secret-at-least-32-characters",
    JWT_REFRESH_SECRET: "preview-refresh-secret-at-least-32-characters",
    ACCESS_TOKEN_TTL: "15m",
    REFRESH_TOKEN_TTL: "7d",
    SUPERADMIN_EMAIL: "superadmin@chowk.example",
    SUPERADMIN_PASSWORD: "PreviewSuperSecret123!",
  };
  for (const [key, value] of Object.entries(defaults)) {
    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function sortJsonKeys(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(sortJsonKeys);
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = sortJsonKeys((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

async function main(): Promise<void> {
  ensurePreviewEnv();
  const { AppModule } = await import("../app.module");
  const app = await NestFactory.create(AppModule, { preview: true, logger: ["error", "warn"] });
  const document = buildOpenApiDocument(app);
  const sorted = sortJsonKeys(document);
  const outputPath = resolve(__dirname, "..", "..", "..", "..", "docs", "openapi.json");
  writeFileSync(outputPath, `${JSON.stringify(sorted, null, 2)}\n`, "utf8");
  await app.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
