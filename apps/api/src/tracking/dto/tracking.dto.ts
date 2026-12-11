import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Min,
  ValidateNested,
} from "class-validator";
import { TRACKING_LIMITS, TrackingStatus } from "@chowk/shared";
import { PaginationQueryDto } from "../../common/dto/pagination-query.dto";

export class TrackingStepInputDto {
  @ApiProperty({ example: "received" })
  @IsString()
  @Matches(/^[a-z0-9_]+$/)
  @MaxLength(40)
  key!: string;

  @ApiProperty({ type: Object })
  @IsObject()
  name!: Record<string, string>;
}

export class PutWorkflowDto {
  @ApiProperty({
    type: [TrackingStepInputDto],
    minItems: TRACKING_LIMITS.MIN_STEPS,
    maxItems: TRACKING_LIMITS.MAX_STEPS,
  })
  @IsArray()
  @ArrayMinSize(TRACKING_LIMITS.MIN_STEPS)
  @ArrayMaxSize(TRACKING_LIMITS.MAX_STEPS)
  @ValidateNested({ each: true })
  @Type(() => TrackingStepInputDto)
  steps!: TrackingStepInputDto[];
}

export class TrackingJobListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional({ enum: TrackingStatus })
  @IsOptional()
  @IsEnum(TrackingStatus)
  status?: TrackingStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  q?: string;
}

export class CreateTrackingJobDto {
  @ApiProperty({ example: "9841000001" })
  @IsString()
  @IsNotEmpty()
  customerPhone!: string;

  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  customerName?: string;

  @ApiProperty({ maxLength: 200, example: "Bajaj Pulsar service" })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  title!: string;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price?: number;

  @ApiPropertyOptional({ maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  billNote?: string;
}

export class UpdateTrackingJobDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  customerPhone?: string;

  @ApiPropertyOptional({ maxLength: 100 })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  customerName?: string;

  @ApiPropertyOptional({ maxLength: 200 })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  title?: string;

  @ApiPropertyOptional({ enum: TrackingStatus })
  @IsOptional()
  @IsEnum(TrackingStatus)
  status?: TrackingStatus;

  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price?: number;

  @ApiPropertyOptional({ maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  billNote?: string;
}

export class AdvanceTrackingJobDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  step?: string;

  @ApiPropertyOptional({ maxLength: 500 })
  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}

export class PublicTrackQueryDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  trackingNo?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;
}

export class TrackingWorkflowResponseDto {
  @ApiProperty() _id!: string;
  @ApiProperty() shopId!: string;
  @ApiProperty({ type: [TrackingStepInputDto] }) steps!: TrackingStepInputDto[];
  @ApiProperty({ format: "date-time" }) createdAt!: string;
  @ApiProperty({ format: "date-time" }) updatedAt!: string;
}

export class TrackingHistoryResponseDto {
  @ApiProperty() step!: string;
  @ApiProperty({ format: "date-time" }) at!: string;
  @ApiPropertyOptional() note?: string;
}

export class TrackingJobResponseDto {
  @ApiProperty() _id!: string;
  @ApiProperty() shopId!: string;
  @ApiProperty() trackingNo!: string;
  @ApiPropertyOptional() customerName?: string;
  @ApiProperty() customerPhone!: string;
  @ApiProperty() title!: string;
  @ApiProperty() currentStep!: string;
  @ApiProperty({ type: [TrackingHistoryResponseDto] }) history!: TrackingHistoryResponseDto[];
  @ApiProperty({ enum: TrackingStatus }) status!: TrackingStatus;
  @ApiPropertyOptional() price?: number;
  @ApiPropertyOptional() billNote?: string;
  @ApiPropertyOptional({ format: "date-time", nullable: true }) completedAt?: string | null;
  @ApiProperty({ format: "date-time" }) createdAt!: string;
  @ApiProperty({ format: "date-time" }) updatedAt!: string;
}

export class PublicTrackingStepDto {
  @ApiProperty() key!: string;
  @ApiProperty({ type: Object }) name!: Record<string, string>;
  @ApiProperty() done!: boolean;
  @ApiPropertyOptional({ format: "date-time", nullable: true }) completedAt?: string | null;
}

export class PublicTrackingResultDto {
  @ApiProperty() trackingNo!: string;
  @ApiProperty() title!: string;
  @ApiProperty({ enum: TrackingStatus }) status!: TrackingStatus;
  @ApiProperty() currentStep!: string;
  @ApiProperty({ type: [PublicTrackingStepDto] }) steps!: PublicTrackingStepDto[];
  @ApiPropertyOptional() price?: number;
  @ApiPropertyOptional() billNote?: string;
  @ApiProperty({ format: "date-time" }) updatedAt!: string;
}
