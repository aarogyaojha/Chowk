import { ApiProperty } from "@nestjs/swagger";
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from "class-validator";
import { ApiPropertyOptional } from "@nestjs/swagger";
import type { AuthLoginDto, AuthMeDto, AuthRefreshDto } from "@chowk/shared";
import { UserResponseDto } from "../../users/dto/user.dto";

export class LoginDto {
  @ApiProperty({
    description: "User email address or phone number",
    example: "superadmin@chowk.example",
  })
  @IsString()
  @IsNotEmpty()
  identifier!: string;

  @ApiProperty({ description: "User password", example: "SuperSecret123!" })
  @IsString()
  @IsNotEmpty()
  password!: string;
}

export class RegisterDto {
  @ApiProperty({ minLength: 2, maxLength: 100 })
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  name!: string;
  @ApiProperty({ format: "email" }) @IsEmail() email!: string;
  @ApiProperty({ minLength: 8, maxLength: 128 })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional({ maxLength: 500 }) @IsOptional() @IsString() @MaxLength(500) note?: string;
}

export class RegistrationResponseDto {
  @ApiProperty({ example: "Registration received. An administrator will review your account." })
  message!: string;
}

export class AuthLoginResponseDto implements AuthLoginDto {
  @ApiProperty({ example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." })
  accessToken!: string;

  @ApiProperty({ type: UserResponseDto })
  user!: UserResponseDto;

  @ApiProperty({ type: [String], example: ["users:read", "roles:read"] })
  effectivePermissions!: string[];
}

export class AuthRefreshResponseDto implements AuthRefreshDto {
  @ApiProperty({ example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." })
  accessToken!: string;
}

export class AuthLogoutResponseDto {
  @ApiProperty({ example: true, enum: [true] })
  loggedOut!: true;
}

export class AuthMeResponseDto implements AuthMeDto {
  @ApiProperty({ type: UserResponseDto })
  user!: UserResponseDto;

  @ApiProperty({ type: [String], example: ["users:read", "roles:read"] })
  effectivePermissions!: string[];

  @ApiProperty({ example: false })
  phoneVerified!: boolean;
}

export class ConfirmPhoneVerificationDto {
  @ApiProperty({ example: "123456" })
  @IsString()
  @Matches(/^\d{6}$/)
  code!: string;
}

export class PhoneVerificationSentResponseDto {
  @ApiProperty({ example: true })
  sent!: boolean;

  @ApiProperty({ format: "date-time" })
  resendAvailableAt!: string;

  @ApiProperty({ format: "date-time" })
  expiresAt!: string;
}

export class PhoneVerificationConfirmedResponseDto {
  @ApiProperty({ example: true })
  phoneVerified!: boolean;

  @ApiProperty({ format: "date-time" })
  phoneVerifiedAt!: string;
}
