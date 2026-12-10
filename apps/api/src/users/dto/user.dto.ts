import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import {
  ArrayUnique,
  IsArray,
  IsEmail,
  IsEnum,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from "class-validator";
import { UserStatus, type UserDto } from "@chowk/shared";
import { PaginationQueryDto } from "../../common/dto/pagination-query.dto";

export class ListUsersQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: UserStatus, enumName: "UserStatus", example: UserStatus.ACTIVE })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @ApiPropertyOptional({ description: "Filter by role ID", example: "65f1a2b3c4d5e6f7a8b9c0d1" })
  @IsOptional()
  @IsString()
  role?: string;

  @ApiPropertyOptional({
    description: "Filter by shop ID (Mongo ObjectId)",
    example: "65f1a2b3c4d5e6f7a8b9c0d2",
  })
  @IsOptional()
  @IsMongoId()
  shopId?: string;
}

export class CreateUserDto {
  @ApiProperty({ format: "email", example: "merchant@chowk.example" })
  @IsEmail()
  email!: string;

  @ApiPropertyOptional({
    description: "Phone number (Nepal or E.164 format)",
    example: "+9779800000001",
  })
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiProperty({ minLength: 8, maxLength: 128, example: "StrongPass123!" })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;

  @ApiProperty({ maxLength: 100, example: "Sita Gurung" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name!: string;

  @ApiPropertyOptional({ enum: UserStatus, enumName: "UserStatus", example: UserStatus.ACTIVE })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;

  @ApiPropertyOptional({
    description: "Shop ID for shop-scoped users, or null for platform users",
    nullable: true,
    type: String,
    example: "65f1a2b3c4d5e6f7a8b9c0d2",
  })
  @IsOptional()
  @IsMongoId()
  shopId?: string | null;

  @ApiPropertyOptional({ type: [String], example: ["65f1a2b3c4d5e6f7a8b9c0d1"] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsMongoId({ each: true })
  roleIds?: string[];

  @ApiPropertyOptional({ type: [String], example: ["users:read"] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  grantedPermissions?: string[];

  @ApiPropertyOptional({ type: [String], example: [] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  deniedPermissions?: string[];
}

export class UpdateUserDto {
  @ApiPropertyOptional({
    nullable: true,
    type: String,
    description: "Assign a live non-GENERAL shop, or null for platform scope",
  })
  @IsOptional()
  @IsMongoId()
  shopId?: string | null;

  @ApiPropertyOptional({ format: "email", example: "updated@chowk.example" })
  @IsOptional()
  @IsEmail()
  email?: string;

  @ApiPropertyOptional({ nullable: true, type: String, example: "+9779800000002" })
  @IsOptional()
  @IsString()
  phone?: string | null;

  @ApiPropertyOptional({ minLength: 8, maxLength: 128, example: "NewStrongPass123!" })
  @IsOptional()
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password?: string;

  @ApiPropertyOptional({ maxLength: 100, example: "Sita Gurung" })
  @IsOptional()
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ enum: UserStatus, enumName: "UserStatus", example: UserStatus.ACTIVE })
  @IsOptional()
  @IsEnum(UserStatus)
  status?: UserStatus;
}

export class AssignUserRolesDto {
  @ApiProperty({ type: [String], example: ["65f1a2b3c4d5e6f7a8b9c0d1"] })
  @IsArray()
  @ArrayUnique()
  @IsMongoId({ each: true })
  roleIds!: string[];
}

export class AssignUserPermissionsDto {
  @ApiProperty({ type: [String], example: ["users:read"] })
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  grant!: string[];

  @ApiProperty({ type: [String], example: [] })
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  deny!: string[];
}

export class ApproveUserDto {
  @ApiProperty({ description: "Shop ID to assign to the approved user" })
  @IsMongoId()
  shopId!: string;
  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsMongoId({ each: true })
  roleIds?: string[];
}

export class RejectUserDto {
  @ApiPropertyOptional({ maxLength: 300 })
  @IsOptional()
  @IsString()
  @MaxLength(300)
  reason?: string;
}

export class UserResponseDto implements UserDto {
  @ApiProperty({ example: "65f1a2b3c4d5e6f7a8b9c0d0" })
  id!: string;

  @ApiProperty({ format: "email", example: "merchant@chowk.example" })
  email!: string;

  @ApiProperty({ nullable: true, type: String, example: "+9779800000001" })
  phone!: string | null;

  @ApiProperty({ example: "Sita Gurung" })
  name!: string;

  @ApiProperty({ enum: UserStatus, enumName: "UserStatus", example: UserStatus.ACTIVE })
  status!: `${UserStatus}`;

  @ApiProperty({ nullable: true, type: String, example: "65f1a2b3c4d5e6f7a8b9c0d2" })
  shopId!: string | null;

  @ApiProperty({ type: [String], example: ["65f1a2b3c4d5e6f7a8b9c0d1"] })
  roleIds!: string[];

  @ApiProperty({ type: [String], example: [] })
  grantedPermissions!: string[];

  @ApiProperty({ type: [String], example: [] })
  deniedPermissions!: string[];

  @ApiProperty({ nullable: true, type: String, format: "date-time", example: null })
  lastLoginAt!: string | null;

  @ApiProperty({ format: "date-time", example: "2026-12-09T00:00:00.000Z" })
  createdAt!: string;

  @ApiProperty({ format: "date-time", example: "2026-12-09T00:00:00.000Z" })
  updatedAt!: string;
}
