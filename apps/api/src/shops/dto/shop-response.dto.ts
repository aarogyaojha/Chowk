import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { ShopStatus, TemplateType } from "@chowk/shared";

import {
  PublicHowTrackingWorksSectionDto,
  PublicOurStorySectionDto,
  PublicWhatWeDoSectionDto,
} from "./public-shop.dto";

export class ShopResponseDto {
  @ApiProperty() _id!: string;
  @ApiProperty() slug!: string;
  @ApiProperty({ type: Object }) name!: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) shortDescription?: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) welcome?: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) about?: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) whatWeDo?: Record<string, string>;
  @ApiPropertyOptional({ type: PublicWhatWeDoSectionDto })
  whatWeDoSection?: PublicWhatWeDoSectionDto;
  @ApiPropertyOptional({ type: Object }) story?: Record<string, string>;
  @ApiPropertyOptional({ type: PublicOurStorySectionDto })
  ourStorySection?: PublicOurStorySectionDto;
  @ApiPropertyOptional({ type: PublicHowTrackingWorksSectionDto })
  howTrackingWorksSection?: PublicHowTrackingWorksSectionDto;
  @ApiPropertyOptional() logoUrl?: string;
  @ApiPropertyOptional() heroImageUrl?: string;
  @ApiPropertyOptional({ example: "#15803d" }) themeColor?: string;
  @ApiProperty({ enum: TemplateType }) templateType!: TemplateType;
  @ApiProperty() businessType!: string;
  @ApiPropertyOptional({ type: [String] }) businessTypes?: string[];
  @ApiProperty({ enum: ShopStatus }) status!: ShopStatus;
  @ApiPropertyOptional({ type: Object }) contact?: Record<string, unknown>;
  @ApiPropertyOptional({ type: Object }) location?: Record<string, unknown>;
  @ApiPropertyOptional({ type: [Object] }) openingHours?: Record<string, unknown>[];
  @ApiPropertyOptional({ type: Object }) social?: Record<string, string>;
  @ApiPropertyOptional() googleReviewUrl?: string;
  @ApiProperty() defaultLanguage!: string;
  @ApiProperty({ type: [String] }) enabledLanguages!: string[];
  @ApiPropertyOptional({ nullable: true, type: String }) trackitOrgSlug?: string | null;
  @ApiPropertyOptional({ nullable: true, type: String }) trackitApiKeyPrefix?: string | null;
  @ApiPropertyOptional() trackitConfigured?: boolean;
  @ApiProperty({ format: "date-time" }) createdAt!: string;
  @ApiProperty({ format: "date-time" }) updatedAt!: string;
}
export class CatalogCategoryResponseDto {
  @ApiProperty() _id!: string;
  @ApiProperty() shopId!: string;
  @ApiProperty({ type: Object }) name!: Record<string, string>;
  @ApiProperty() sortOrder!: number;
  @ApiProperty({ format: "date-time" }) createdAt!: string;
  @ApiProperty({ format: "date-time" }) updatedAt!: string;
}
export class CatalogItemResponseDto {
  @ApiProperty() _id!: string;
  @ApiProperty() shopId!: string;
  @ApiPropertyOptional({ nullable: true, type: String }) categoryId?: string | null;
  @ApiProperty({ type: Object }) name!: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) description?: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) unit?: Record<string, string>;
  @ApiPropertyOptional() price?: number;
  @ApiPropertyOptional() imageUrl?: string;
  @ApiProperty() available!: boolean;
  @ApiProperty() featured!: boolean;
  @ApiProperty() sortOrder!: number;
  @ApiProperty({ type: [String] }) tags!: string[];
  @ApiProperty({ format: "date-time" }) createdAt!: string;
  @ApiProperty({ format: "date-time" }) updatedAt!: string;
}
