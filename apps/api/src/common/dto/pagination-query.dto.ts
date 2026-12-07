import { Type } from "class-transformer";
import { IsIn, IsInt, IsOptional, IsString, Max, Min } from "class-validator";
import { PAGINATION } from "@chowk/shared";
export class PaginationQueryDto {
  @Type(() => Number) @IsInt() @Min(PAGINATION.DEFAULT_PAGE) page = PAGINATION.DEFAULT_PAGE;
  @Type(() => Number) @IsInt() @Min(1) @Max(PAGINATION.MAX_LIMIT) limit = PAGINATION.DEFAULT_LIMIT;
  @IsOptional() @IsString() sort?: string;
  @IsOptional() @IsIn(["asc", "desc"]) order?: "asc" | "desc";
}
