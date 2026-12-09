import { ApiProperty } from "@nestjs/swagger";
import { IsNotEmpty, IsString } from "class-validator";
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
}
