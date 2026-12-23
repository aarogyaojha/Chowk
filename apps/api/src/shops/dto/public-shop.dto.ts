import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { BUSINESS_TYPES, BusinessType, TemplateType } from "@chowk/shared";

export class PublicShopContactDto {
  @ApiPropertyOptional() phone?: string;
  @ApiPropertyOptional() whatsapp?: string;
  @ApiPropertyOptional() email?: string;
}

export class PublicShopLocationDto {
  @ApiPropertyOptional({ type: Object }) address?: Record<string, string>;
  @ApiPropertyOptional() mapUrl?: string;
  @ApiPropertyOptional() lat?: number;
  @ApiPropertyOptional() lng?: number;
}

export class PublicShopHoursDto {
  @ApiProperty() day!: number;
  @ApiProperty() open!: string;
  @ApiProperty() close!: string;
  @ApiPropertyOptional() closed?: boolean;
}

export class PublicShopSocialDto {
  @ApiPropertyOptional() facebook?: string;
  @ApiPropertyOptional() instagram?: string;
  @ApiPropertyOptional() tiktok?: string;
  @ApiPropertyOptional() website?: string;
}

export class PublicWhatWeDoExampleDto {
  @ApiProperty() visible!: boolean;
  @ApiPropertyOptional() icon?: string;
  @ApiPropertyOptional() imageUrl?: string;
  @ApiProperty({ type: Object }) title!: Record<string, string>;
  @ApiProperty({ type: Object }) subtitle!: Record<string, string>;
  @ApiPropertyOptional({ nullable: true, type: String }) categoryId?: string | null;
  @ApiProperty() sortOrder!: number;
}

export class PublicWhatWeDoSectionDto {
  @ApiProperty() visible!: boolean;
  @ApiPropertyOptional({ type: Object }) heading?: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) body?: Record<string, string>;
  @ApiProperty({ type: [PublicWhatWeDoExampleDto] }) examples!: PublicWhatWeDoExampleDto[];
}

export class PublicOurStorySectionDto {
  @ApiProperty() visible!: boolean;
  @ApiPropertyOptional({ type: Object }) heading?: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) body?: Record<string, string>;
  @ApiPropertyOptional() imageUrl?: string;
  @ApiPropertyOptional({ type: Object }) buttonLabel?: Record<string, string>;
}

export class PublicHowTrackingStepDto {
  @ApiProperty() visible!: boolean;
  @ApiProperty({ type: Object }) title!: Record<string, string>;
  @ApiProperty({ type: Object }) subtitle!: Record<string, string>;
  @ApiProperty() sortOrder!: number;
}

export class PublicHowTrackingWorksSectionDto {
  @ApiProperty() visible!: boolean;
  @ApiPropertyOptional({ type: Object }) heading?: Record<string, string>;
  @ApiProperty({ type: [PublicHowTrackingStepDto] }) steps!: PublicHowTrackingStepDto[];
}

export class PublicCatalogItemDto {
  @ApiProperty() id!: string;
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
}
export class PublicFeaturedItemDto {
  @ApiProperty({ type: Object }) name!: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) description?: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) unit?: Record<string, string>;
  @ApiPropertyOptional() price?: number;
  @ApiPropertyOptional() imageUrl?: string;
  @ApiProperty() featured!: boolean;
  @ApiProperty({ type: [String] }) tags!: string[];
  @ApiProperty() sortOrder!: number;
}
export class PublicShopDto {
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
  @ApiProperty({ enum: BUSINESS_TYPES })
  businessType!: BusinessType;
  @ApiPropertyOptional({ enum: BUSINESS_TYPES, isArray: true })
  businessTypes?: BusinessType[];
  @ApiPropertyOptional({ type: PublicShopContactDto }) contact?: PublicShopContactDto;
  @ApiPropertyOptional({ type: PublicShopLocationDto }) location?: PublicShopLocationDto;
  @ApiPropertyOptional({ type: [PublicShopHoursDto] }) openingHours?: PublicShopHoursDto[];
  @ApiPropertyOptional({ type: PublicShopSocialDto }) social?: PublicShopSocialDto;
  @ApiPropertyOptional() googleReviewUrl?: string;
  @ApiProperty() defaultLanguage!: string;
  @ApiProperty({ type: [String] }) enabledLanguages!: string[];
  @ApiProperty({ type: [PublicFeaturedItemDto] }) featuredItems!: PublicFeaturedItemDto[];
}
export class PublicCatalogCategoryDto {
  @ApiProperty() id!: string;
  @ApiProperty({ type: Object }) name!: Record<string, string>;
  @ApiProperty() sortOrder!: number;
}
export class PublicCatalogDto {
  @ApiProperty({ type: [PublicCatalogCategoryDto] }) categories!: PublicCatalogCategoryDto[];
  @ApiProperty({ type: [PublicCatalogItemDto] }) items!: PublicCatalogItemDto[];
}
