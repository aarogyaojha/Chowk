import { applyDecorators, type Type } from "@nestjs/common";
import { ApiExtraModels, ApiResponse, getSchemaPath } from "@nestjs/swagger";
import { ApiPaginatedEnvelopeDto, PaginationMetaDto } from "./swagger-schemas";

export function ApiPaginatedResponse<TModel extends Type<unknown>>(
  model: TModel,
  description = "Paginated response",
): MethodDecorator {
  return applyDecorators(
    ApiExtraModels(ApiPaginatedEnvelopeDto, PaginationMetaDto, model),
    ApiResponse({
      status: 200,
      description,
      schema: {
        allOf: [
          { $ref: getSchemaPath(ApiPaginatedEnvelopeDto) },
          {
            type: "object",
            required: ["data", "meta"],
            properties: {
              data: {
                type: "array",
                items: { $ref: getSchemaPath(model) },
              },
              meta: {
                $ref: getSchemaPath(PaginationMetaDto),
              },
            },
          },
        ],
      },
    }),
  );
}
