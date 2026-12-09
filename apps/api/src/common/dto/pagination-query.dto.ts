import { ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { PAGINATION } from "@chowk/shared";

export class PaginationQueryDto {
  @ApiPropertyOptional({
    description: "1-based page number",
    minimum: PAGINATION.DEFAULT_PAGE,
    default: PAGINATION.DEFAULT_PAGE,
    example: 1,
  })
  @Type(() => Number)
  @IsInt()
  @Min(PAGINATION.DEFAULT_PAGE)
  page = PAGINATION.DEFAULT_PAGE;

  @ApiPropertyOptional({
    description: "Number of items per page",
    minimum: 1,
    maximum: PAGINATION.MAX_LIMIT,
    default: PAGINATION.DEFAULT_LIMIT,
    example: 20,
  })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(PAGINATION.MAX_LIMIT)
  limit = PAGINATION.DEFAULT_LIMIT;

  @ApiPropertyOptional({ description: "Field name to sort by", example: "createdAt" })
  @IsOptional()
  @IsString()
  sort?: string;

  @ApiPropertyOptional({ description: "Sort direction", enum: ["asc", "desc"], example: "desc" })
  @IsOptional()
  @IsIn(["asc", "desc"])
  order?: "asc" | "desc";
}
