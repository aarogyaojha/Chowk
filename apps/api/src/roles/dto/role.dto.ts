import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  ArrayUnique,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
} from "class-validator";
import { RoleScope, type RoleDto } from "@chowk/shared";

export const ROLE_SLUG_REGEX = /^[a-z0-9][a-z0-9_-]{1,49}$/;

export class CreateRoleDto {
  @ApiProperty({ maxLength: 80, example: "Shop Manager" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name!: string;

  @ApiProperty({
    pattern: ROLE_SLUG_REGEX.source,
    minLength: 2,
    maxLength: 50,
    example: "shop_manager",
  })
  @IsString()
  @Matches(ROLE_SLUG_REGEX, {
    message: "slug must be 2-50 lowercase alphanumeric characters, hyphens, or underscores",
  })
  slug!: string;

  @ApiPropertyOptional({ maxLength: 250, example: "Manages shop catalog and staff" })
  @IsOptional()
  @IsString()
  @MaxLength(250)
  description?: string;

  @ApiProperty({ enum: RoleScope, enumName: "RoleScope", example: RoleScope.SHOP })
  @IsEnum(RoleScope)
  scope!: RoleScope;

  @ApiPropertyOptional({ type: [String], example: ["users:read", "users:create"] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  permissions?: string[];
}

export class UpdateRoleDto {
  @ApiPropertyOptional({ maxLength: 80, example: "Shop Lead" })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name?: string;

  @ApiPropertyOptional({
    pattern: ROLE_SLUG_REGEX.source,
    minLength: 2,
    maxLength: 50,
    example: "shop_lead",
  })
  @IsOptional()
  @IsString()
  @Matches(ROLE_SLUG_REGEX, {
    message: "slug must be 2-50 lowercase alphanumeric characters, hyphens, or underscores",
  })
  slug?: string;

  @ApiPropertyOptional({ maxLength: 250, example: "Updated role description" })
  @IsOptional()
  @IsString()
  @MaxLength(250)
  description?: string;

  @ApiPropertyOptional({ enum: RoleScope, enumName: "RoleScope", example: RoleScope.SHOP })
  @IsOptional()
  @IsEnum(RoleScope)
  scope?: RoleScope;

  @ApiPropertyOptional({ type: [String], example: ["users:read"] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  permissions?: string[];
}

export class RoleResponseDto implements RoleDto {
  @ApiProperty({ example: "65f1a2b3c4d5e6f7a8b9c0d1" })
  id!: string;

  @ApiProperty({ example: "Shop Admin" })
  name!: string;

  @ApiProperty({ example: "shop_admin" })
  slug!: string;

  @ApiProperty({ example: "Default shop administrator role" })
  description!: string;

  @ApiProperty({ enum: RoleScope, enumName: "RoleScope", example: RoleScope.SHOP })
  scope!: `${RoleScope}`;

  @ApiProperty({ type: [String], example: ["users:read", "users:create"] })
  permissions!: string[];

  @ApiProperty({ example: true })
  isSystem!: boolean;

  @ApiProperty({ format: "date-time", example: "2026-12-09T00:00:00.000Z" })
  createdAt!: string;

  @ApiProperty({ format: "date-time", example: "2026-12-09T00:00:00.000Z" })
  updatedAt!: string;
}
