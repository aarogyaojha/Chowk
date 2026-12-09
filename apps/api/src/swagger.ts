import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { INestApplication } from "@nestjs/common";
import type { NestExpressApplication } from "@nestjs/platform-express";
import { DocumentBuilder, SwaggerModule, type OpenAPIObject } from "@nestjs/swagger";
import { API_PREFIX, API_VERSION } from "@chowk/shared";
import { REFRESH_COOKIE_NAME } from "./auth/auth.controller";
import type { AppConfig } from "./config";

function readApiVersion(): string {
  const candidates = [
    join(__dirname, "..", "package.json"),
    join(__dirname, "..", "..", "package.json"),
    join(process.cwd(), "package.json"),
    join(process.cwd(), "apps", "api", "package.json"),
  ];
  for (const candidate of candidates) {
    if (!existsSync(candidate)) continue;
    const raw = JSON.parse(readFileSync(candidate, "utf8")) as { name?: string; version?: string };
    if (raw.name === "@chowk/api" && raw.version) {
      return raw.version;
    }
  }
  return "0.0.0";
}

function toSnakeCase(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1_$2")
    .replace(/[-\s]+/g, "_")
    .toLowerCase();
}

function normalizeMethodKey(methodKey: string): string {
  if (methodKey === "findAll") return "list";
  if (methodKey === "findOne") return "get";
  if (methodKey === "remove") return "delete";
  return toSnakeCase(methodKey);
}

export function buildOpenApiDocument(app: INestApplication): OpenAPIObject {
  const basePath = `/${API_PREFIX}/${API_VERSION}`;
  const documentConfig = new DocumentBuilder()
    .setTitle("Chowk API")
    .setDescription("Multi-tenant shop site builder API")
    .setVersion(readApiVersion())
    .addServer(basePath, "API v1")
    .addTag("Auth", "Authentication, session refresh, and current actor endpoints")
    .addTag("Users", "User management, role assignment, and permission overrides")
    .addTag("Roles", "Role management and permission sets")
    .addTag("Permissions", "Permission catalog")
    .addTag("Health", "Service health and readiness")
    .addBearerAuth(
      {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "JWT access token",
      },
      "access-token",
    )
    .addCookieAuth(
      REFRESH_COOKIE_NAME,
      {
        type: "apiKey",
        in: "cookie",
        name: REFRESH_COOKIE_NAME,
        description: "HTTP-only refresh token cookie",
      },
      "refresh-cookie",
    )
    .addSecurityRequirements("access-token")
    .build();

  const document = SwaggerModule.createDocument(app, documentConfig, {
    ignoreGlobalPrefix: true,
    operationIdFactory: (controllerKey: string, methodKey: string) => {
      const controller = toSnakeCase(controllerKey.replace(/Controller$/, ""));
      const method = normalizeMethodKey(methodKey);
      return `${controller}_${method}`;
    },
  });

  for (const pathItem of Object.values(document.paths ?? {})) {
    for (const op of Object.values(pathItem ?? {})) {
      if (op && typeof op === "object" && "x-public" in op && op["x-public"] === true) {
        (op as { security?: unknown[] }).security = [];
      }
    }
  }

  return document;
}

export function setupSwagger(app: NestExpressApplication, config: AppConfig): void {
  if (!config.SWAGGER_ENABLED) return;

  const document = buildOpenApiDocument(app);
  const docsPath = `${API_PREFIX}/${API_VERSION}/docs`;
  const jsonPath = `${API_PREFIX}/${API_VERSION}/docs-json`;

  SwaggerModule.setup(docsPath, app, document, {
    jsonDocumentUrl: jsonPath,
    customSiteTitle: `Chowk API ${readApiVersion()}`,
    swaggerOptions: {
      persistAuthorization: true,
    },
  });
}
