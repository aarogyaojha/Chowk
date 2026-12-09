import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ERROR_CODES, type ErrorCode } from "@chowk/shared";

export class PaginationMetaDto {
  @ApiProperty({ example: 1, minimum: 1 })
  page!: number;

  @ApiProperty({ example: 20, minimum: 1, maximum: 100 })
  limit!: number;

  @ApiProperty({ example: 42, minimum: 0 })
  total!: number;

  @ApiProperty({ example: 3, minimum: 0 })
  totalPages!: number;
}

export class ApiSuccessEnvelopeDto {
  @ApiProperty({ example: true, enum: [true] })
  success!: true;
}

export class ApiPaginatedEnvelopeDto extends ApiSuccessEnvelopeDto {
  @ApiProperty({ type: PaginationMetaDto })
  meta!: PaginationMetaDto;
}

export class ApiErrorDetailDto {
  @ApiProperty({ example: "email" })
  field!: string;

  @ApiProperty({ example: "email must be an email" })
  message!: string;
}

export class ApiErrorBodyDto {
  @ApiProperty({ enum: Object.keys(ERROR_CODES), example: "AUTH_UNAUTHENTICATED" })
  code!: ErrorCode;

  @ApiProperty({ example: "Authentication required" })
  message!: string;

  @ApiPropertyOptional({ type: [ApiErrorDetailDto] })
  details?: ApiErrorDetailDto[];

  @ApiProperty({ example: "req_01J00000000000000000000000" })
  requestId!: string;
}

export class ApiErrorEnvelopeDto {
  @ApiProperty({ example: false, enum: [false] })
  success!: false;

  @ApiProperty({ type: ApiErrorBodyDto })
  error!: ApiErrorBodyDto;
}

export class DeletedResponseDto {
  @ApiProperty({ example: true, enum: [true] })
  deleted!: true;
}
