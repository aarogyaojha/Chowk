import { applyDecorators, type Type } from "@nestjs/common";
import { ApiExtraModels, ApiResponse, getSchemaPath } from "@nestjs/swagger";
import { ApiSuccessEnvelopeDto } from "./swagger-schemas";

export interface ApiEnvelopeResponseOptions {
  status?: number;
  description?: string;
  isArray?: boolean;
}

export function ApiEnvelopeResponse<TModel extends Type<unknown>>(
  model: TModel,
  options: ApiEnvelopeResponseOptions = {},
): MethodDecorator {
  const status = options.status ?? 200;
  const dataSchema = options.isArray
    ? { type: "array", items: { $ref: getSchemaPath(model) } }
    : { $ref: getSchemaPath(model) };

  return applyDecorators(
    ApiExtraModels(ApiSuccessEnvelopeDto, model),
    ApiResponse({
      status,
      description: options.description ?? "Successful response",
      schema: {
        allOf: [
          { $ref: getSchemaPath(ApiSuccessEnvelopeDto) },
          {
            type: "object",
            required: ["data"],
            properties: {
              data: dataSchema,
            },
          },
        ],
      },
    }),
  );
}
