import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ERROR_CODES } from "@chowk/shared";

interface OpenApiOperation {
  tags?: string[];
  summary?: string;
  operationId?: string;
  security?: Array<Record<string, string[]>>;
  "x-public"?: boolean;
  responses?: Record<
    string,
    {
      content?: {
        "application/json"?: {
          schema?: { $ref?: string };
          examples?: Record<string, unknown>;
        };
      };
    }
  >;
}

interface OpenApiDoc {
  openapi: string;
  security?: Array<Record<string, string[]>>;
  paths: Record<string, Record<string, OpenApiOperation>>;
  components?: {
    schemas?: Record<string, { properties?: { code?: { enum?: string[] } } }>;
  };
}

describe("OpenAPI spec lint (unit)", () => {
  const specPath = resolve(__dirname, "..", "..", "..", "docs", "openapi.json");
  const spec = JSON.parse(readFileSync(specPath, "utf8")) as OpenApiDoc;

  it("has valid OpenAPI version and paths", () => {
    expect(spec.openapi).toMatch(/^3\.0\./);
    expect(Object.keys(spec.paths).length).toBeGreaterThan(0);
  });

  it("every operation has tag, summary, unique operationId, explicit security or public marker, and valid error schemas", () => {
    const operationIds = new Set<string>();
    const httpMethods = new Set(["get", "post", "put", "patch", "delete", "options", "head"]);

    for (const [pathKey, pathItem] of Object.entries(spec.paths)) {
      for (const [method, op] of Object.entries(pathItem)) {
        if (!httpMethods.has(method)) continue;

        expect(op.tags?.length).toBeGreaterThan(0);
        expect(typeof op.summary).toBe("string");
        expect(op.summary?.trim().length).toBeGreaterThan(0);

        expect(typeof op.operationId).toBe("string");
        expect(op.operationId?.trim().length).toBeGreaterThan(0);
        expect(operationIds.has(op.operationId!)).toBe(false);
        operationIds.add(op.operationId!);

        const isPublic =
          op["x-public"] === true && Array.isArray(op.security) && op.security.length === 0;
        const hasGlobalSecurity = Array.isArray(spec.security) && spec.security.length > 0;
        const hasSecurity =
          (Array.isArray(op.security) && op.security.length > 0) ||
          (op.security === undefined && hasGlobalSecurity);
        if (!isPublic && !hasSecurity) {
          throw new Error(
            `Operation ${method.toUpperCase()} ${pathKey} lacks explicit security or public marker`,
          );
        }

        for (const [status, response] of Object.entries(op.responses ?? {})) {
          const statusNum = Number(status);
          if (statusNum >= 400) {
            const jsonContent = response.content?.["application/json"];
            expect(jsonContent?.schema?.$ref).toBe("#/components/schemas/ApiErrorEnvelopeDto");
            for (const errorCode of Object.keys(jsonContent?.examples ?? {})) {
              expect(ERROR_CODES).toHaveProperty(errorCode);
            }
          }
        }
      }
    }
  });

  it("all error codes in ApiErrorBodyDto enum exist in ERROR_CODES", () => {
    const enumCodes = spec.components?.schemas?.ApiErrorBodyDto?.properties?.code?.enum ?? [];
    expect(enumCodes.length).toBeGreaterThan(0);
    for (const code of enumCodes) {
      expect(ERROR_CODES).toHaveProperty(code);
    }
  });
});
