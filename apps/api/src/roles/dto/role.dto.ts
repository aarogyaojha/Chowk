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
import { RoleScope } from "@chowk/shared";

export const ROLE_SLUG_REGEX = /^[a-z0-9][a-z0-9_-]{1,49}$/;

export class CreateRoleDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name!: string;

  @IsString()
  @Matches(ROLE_SLUG_REGEX, {
    message: "slug must be 2-50 lowercase alphanumeric characters, hyphens, or underscores",
  })
  slug!: string;

  @IsOptional()
  @IsString()
  @MaxLength(250)
  description?: string;

  @IsEnum(RoleScope)
  scope!: RoleScope;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  permissions?: string[];
}

export class UpdateRoleDto {
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(80)
  name?: string;

  @IsOptional()
  @IsString()
  @Matches(ROLE_SLUG_REGEX, {
    message: "slug must be 2-50 lowercase alphanumeric characters, hyphens, or underscores",
  })
  slug?: string;

  @IsOptional()
  @IsString()
  @MaxLength(250)
  description?: string;

  @IsOptional()
  @IsEnum(RoleScope)
  scope?: RoleScope;

  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  permissions?: string[];
}
