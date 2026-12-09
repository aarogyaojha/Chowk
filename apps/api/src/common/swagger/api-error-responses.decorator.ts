import { applyDecorators } from "@nestjs/common";
import { ApiExtraModels, ApiResponse, getSchemaPath } from "@nestjs/swagger";
import { ERROR_CODES, type ErrorCode } from "@chowk/shared";
import { ApiErrorEnvelopeDto } from "./swagger-schemas";

export function ApiErrorResponses(...errorCodes: ErrorCode[]): MethodDecorator {
  const byStatus = new Map<number, ErrorCode[]>();
  for (const code of errorCodes) {
    const status = ERROR_CODES[code].status;
    const list = byStatus.get(status) ?? [];
    list.push(code);
    byStatus.set(status, list);
  }

  const decorators: Array<ClassDecorator | MethodDecorator | PropertyDecorator> = [
    ApiExtraModels(ApiErrorEnvelopeDto),
  ];

  for (const [status, codes] of byStatus.entries()) {
    const examples: Record<string, { summary: string; value: unknown }> = {};
    for (const code of codes) {
      const def = ERROR_CODES[code];
      examples[code] = {
        summary: def.message,
        value: {
          success: false,
          error: {
            code,
            message: def.message,
            ...(code === "COMMON_VALIDATION_FAILED"
              ? { details: [{ field: "field", message: "validation error" }] }
              : {}),
            requestId: "req_01J00000000000000000000000",
          },
        },
      };
    }

    decorators.push(
      ApiResponse({
        status,
        description: codes.map((code) => `${code}: ${ERROR_CODES[code].message}`).join("; "),
        content: {
          "application/json": {
            schema: { $ref: getSchemaPath(ApiErrorEnvelopeDto) },
            examples,
          },
        },
      }),
    );
  }

  return applyDecorators(...decorators);
}
