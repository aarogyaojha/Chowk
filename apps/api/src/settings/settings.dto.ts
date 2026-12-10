import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsOptional, ValidateNested } from "class-validator";
import { Type } from "class-transformer";
import type { PlatformSettings, PublicPlatformSettings } from "@chowk/shared";
class ToggleDto {
  @ApiProperty() @IsBoolean() enabled!: boolean;
}
export class PatchPlatformSettingsDto {
  @ApiProperty({ required: false, type: ToggleDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => ToggleDto)
  selfRegistration?: ToggleDto;
  @ApiProperty({ required: false, type: ToggleDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => ToggleDto)
  phone?: ToggleDto;
}
export class PlatformSettingsResponseDto implements PlatformSettings {
  @ApiProperty({ type: ToggleDto }) selfRegistration!: ToggleDto;
  @ApiProperty({ type: ToggleDto }) phone!: ToggleDto;
}
export class PublicSettingsResponseDto implements PublicPlatformSettings {
  @ApiProperty() selfRegistrationEnabled!: boolean;
  @ApiProperty() phoneEnabled!: boolean;
}
