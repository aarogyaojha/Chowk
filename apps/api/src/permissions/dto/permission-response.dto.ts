import { ApiProperty } from "@nestjs/swagger";
import type { PermissionDto, PermissionScope } from "@chowk/shared";

export class PermissionResponseDto implements PermissionDto {
  @ApiProperty({ example: "users:read" })
  key!: string;

  @ApiProperty({ enum: ["PLATFORM", "SHOP", "BOTH"], example: "SHOP" })
  scope!: PermissionScope;

  @ApiProperty({ example: "View users" })
  description!: string;
}
