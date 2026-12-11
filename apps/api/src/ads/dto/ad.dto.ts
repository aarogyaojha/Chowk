import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  IsBoolean,
  IsDateString,
  IsIn,
  IsObject,
  IsOptional,
  IsUrl,
  MaxLength,
} from "class-validator";
import { BUSINESS_TYPES, SHOP_LIMITS, type BusinessType } from "@chowk/shared";
import { PaginationQueryDto } from "../../common/dto/pagination-query.dto";

export class AdListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => (value === "true" ? true : value === "false" ? false : value))
  @IsBoolean()
  active?: boolean;

  @ApiPropertyOptional({ enum: BUSINESS_TYPES })
  @IsOptional()
  @IsIn(BUSINESS_TYPES)
  businessType?: BusinessType;
}

export class CreateAdDto {
  @ApiProperty({ type: Object })
  @IsObject()
  title!: Record<string, string>;

  @ApiProperty({ maxLength: SHOP_LIMITS.URL })
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(SHOP_LIMITS.URL)
  imageUrl!: string;

  @ApiProperty({ maxLength: SHOP_LIMITS.URL })
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(SHOP_LIMITS.URL)
  linkUrl!: string;

  @ApiProperty({ enum: BUSINESS_TYPES })
  @IsIn(BUSINESS_TYPES)
  advertiserBusinessType!: BusinessType;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @ApiPropertyOptional({ format: "date-time", nullable: true })
  @IsOptional()
  @IsDateString()
  startsAt?: string | null;

  @ApiPropertyOptional({ format: "date-time", nullable: true })
  @IsOptional()
  @IsDateString()
  endsAt?: string | null;
}

export class UpdateAdDto extends PartialType(CreateAdDto) {}

export class AdResponseDto {
  @ApiProperty() _id!: string;
  @ApiProperty({ type: Object }) title!: Record<string, string>;
  @ApiProperty() imageUrl!: string;
  @ApiProperty() linkUrl!: string;
  @ApiProperty({ enum: BUSINESS_TYPES }) advertiserBusinessType!: BusinessType;
  @ApiProperty() active!: boolean;
  @ApiPropertyOptional({ format: "date-time", nullable: true }) startsAt?: string | null;
  @ApiPropertyOptional({ format: "date-time", nullable: true }) endsAt?: string | null;
  @ApiProperty({ format: "date-time" }) createdAt!: string;
  @ApiProperty({ format: "date-time" }) updatedAt!: string;
}

export class PublicAdDto {
  @ApiProperty({ type: Object }) title!: Record<string, string>;
  @ApiProperty() imageUrl!: string;
  @ApiProperty() linkUrl!: string;
}
