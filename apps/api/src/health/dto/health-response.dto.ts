import { ApiProperty } from "@nestjs/swagger";

export class HealthResponseDto {
  @ApiProperty({ example: "ok" })
  status!: string;

  @ApiProperty({ example: 12.345 })
  uptime!: number;

  @ApiProperty({ enum: ["connected", "disconnected"], example: "connected" })
  mongo!: string;
}
