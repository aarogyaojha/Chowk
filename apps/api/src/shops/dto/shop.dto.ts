import { ApiProperty, ApiPropertyOptional, PartialType } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsEmail,
  IsEnum,
  IsIn,
  IsInt,
  IsMongoId,
  IsNumber,
  IsObject,
  IsOptional,
  IsString,
  IsUrl,
  Max,
  MaxLength,
  Matches,
  Min,
  MinLength,
  ValidateIf,
  ValidateNested,
} from "class-validator";
import {
  BUSINESS_TYPES,
  SHOP_LIMITS,
  ShopStatus,
  THEME_COLOR_REGEX,
  TemplateType,
} from "@chowk/shared";
import { PaginationQueryDto } from "../../common/dto/pagination-query.dto";

export class ShopListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional() @IsOptional() @IsString() q?: string;
  @ApiPropertyOptional({ enum: ShopStatus }) @IsOptional() @IsEnum(ShopStatus) status?: ShopStatus;
  @ApiPropertyOptional({ enum: TemplateType })
  @IsOptional()
  @IsEnum(TemplateType)
  templateType?: TemplateType;
  @ApiPropertyOptional({ enum: BUSINESS_TYPES })
  @IsOptional()
  @IsIn(BUSINESS_TYPES)
  businessType?: string;
}
export class CatalogListQueryDto extends PaginationQueryDto {
  @ApiPropertyOptional() @IsOptional() @IsString() category?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === "true")
  @IsBoolean()
  featured?: boolean;
  @ApiPropertyOptional()
  @IsOptional()
  @Transform(({ value }) => value === "true")
  @IsBoolean()
  available?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsString() q?: string;
}

export class ShopAdminInputDto {
  @ApiProperty({ maxLength: 100 }) @IsString() @MaxLength(100) name!: string;
  @ApiProperty({ format: "email" }) @IsEmail() email!: string;
  @ApiProperty({ minLength: 8, maxLength: 128 })
  @IsString()
  @MinLength(8)
  @MaxLength(128)
  password!: string;
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
}

export class ShopContactInputDto {
  @ApiPropertyOptional() @IsOptional() @IsString() phone?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() whatsapp?: string;
  @ApiPropertyOptional({ format: "email" }) @IsOptional() @IsEmail() email?: string;
}
export class ShopLocationInputDto {
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() address?: Record<string, string>;
  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(SHOP_LIMITS.URL)
  mapUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsNumber() lat?: number;
  @ApiPropertyOptional() @IsOptional() @IsNumber() lng?: number;
}
export class ShopHoursInputDto {
  @ApiProperty({ minimum: 0, maximum: 6 })
  @IsInt()
  @Min(0)
  @Max(SHOP_LIMITS.HOURS_ENTRIES - 1)
  day!: number;
  @ApiProperty() @IsString() @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) open!: string;
  @ApiProperty() @IsString() @Matches(/^([01]\d|2[0-3]):[0-5]\d$/) close!: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() closed?: boolean;
}
export class ShopSocialInputDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(SHOP_LIMITS.URL)
  facebook?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(SHOP_LIMITS.URL)
  instagram?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(SHOP_LIMITS.URL)
  tiktok?: string;
  @ApiPropertyOptional()
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(SHOP_LIMITS.URL)
  website?: string;
}

export class WhatWeDoExampleInputDto {
  @ApiPropertyOptional() @IsOptional() @IsBoolean() visible?: boolean;
  @ApiPropertyOptional({ maxLength: SHOP_LIMITS.WHAT_WE_DO_ICON })
  @IsOptional()
  @IsString()
  @MaxLength(SHOP_LIMITS.WHAT_WE_DO_ICON)
  icon?: string;
  @ApiPropertyOptional({ maxLength: SHOP_LIMITS.URL })
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(SHOP_LIMITS.URL)
  imageUrl?: string;
  @ApiProperty({ type: Object }) @IsObject() title!: Record<string, string>;
  @ApiProperty({ type: Object }) @IsObject() subtitle!: Record<string, string>;
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @IsMongoId() categoryId?: string | null;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}
export class WhatWeDoSectionInputDto {
  @ApiPropertyOptional() @IsOptional() @IsBoolean() visible?: boolean;
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() heading?: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() body?: Record<string, string>;
  @ApiPropertyOptional({
    type: [WhatWeDoExampleInputDto],
    maxItems: SHOP_LIMITS.WHAT_WE_DO_EXAMPLES,
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(SHOP_LIMITS.WHAT_WE_DO_EXAMPLES)
  @ValidateNested({ each: true })
  @Type(() => WhatWeDoExampleInputDto)
  examples?: WhatWeDoExampleInputDto[];
}
export class OurStorySectionInputDto {
  @ApiPropertyOptional() @IsOptional() @IsBoolean() visible?: boolean;
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() heading?: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() body?: Record<string, string>;
  @ApiPropertyOptional({ maxLength: SHOP_LIMITS.URL })
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(SHOP_LIMITS.URL)
  imageUrl?: string;
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() buttonLabel?: Record<
    string,
    string
  >;
}

export class HowTrackingStepInputDto {
  @ApiPropertyOptional() @IsOptional() @IsBoolean() visible?: boolean;
  @ApiProperty({ type: Object }) @IsObject() title!: Record<string, string>;
  @ApiProperty({ type: Object }) @IsObject() subtitle!: Record<string, string>;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}

export class HowTrackingWorksSectionInputDto {
  @ApiPropertyOptional() @IsOptional() @IsBoolean() visible?: boolean;
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() heading?: Record<string, string>;
  @ApiPropertyOptional({
    type: [HowTrackingStepInputDto],
    maxItems: SHOP_LIMITS.HOW_TRACKING_STEPS,
  })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(SHOP_LIMITS.HOW_TRACKING_STEPS)
  @ValidateNested({ each: true })
  @Type(() => HowTrackingStepInputDto)
  steps?: HowTrackingStepInputDto[];
}

export class CreateShopDto {
  @ApiProperty({ minLength: 2, maxLength: 50 }) @IsString() @MaxLength(50) slug!: string;
  @ApiProperty({ type: Object }) @IsObject() name!: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() shortDescription?: Record<
    string,
    string
  >;
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() welcome?: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() about?: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() whatWeDo?: Record<
    string,
    string
  >;
  @ApiPropertyOptional({ type: WhatWeDoSectionInputDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => WhatWeDoSectionInputDto)
  whatWeDoSection?: WhatWeDoSectionInputDto;
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() story?: Record<string, string>;
  @ApiPropertyOptional({ type: OurStorySectionInputDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => OurStorySectionInputDto)
  ourStorySection?: OurStorySectionInputDto;
  @ApiPropertyOptional({ type: HowTrackingWorksSectionInputDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => HowTrackingWorksSectionInputDto)
  howTrackingWorksSection?: HowTrackingWorksSectionInputDto;
  @ApiPropertyOptional({ maxLength: SHOP_LIMITS.URL })
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(SHOP_LIMITS.URL)
  logoUrl?: string;
  @ApiPropertyOptional({ maxLength: SHOP_LIMITS.URL })
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(SHOP_LIMITS.URL)
  heroImageUrl?: string;
  @ApiPropertyOptional({ example: "#15803d", nullable: true, type: String })
  @IsOptional()
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @ValidateIf((_, value) => value !== null && value !== "")
  @IsString()
  @Matches(THEME_COLOR_REGEX)
  themeColor?: string | null;
  @ApiProperty({ enum: TemplateType }) @IsEnum(TemplateType) templateType!: TemplateType;
  @ApiPropertyOptional({ enum: BUSINESS_TYPES })
  @ValidateIf((o: CreateShopDto) => !o.businessTypes?.length)
  @IsIn(BUSINESS_TYPES)
  businessType?: string;
  @ApiPropertyOptional({ enum: BUSINESS_TYPES, isArray: true })
  @ValidateIf((o: CreateShopDto) => !o.businessType)
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(BUSINESS_TYPES.length)
  @IsIn(BUSINESS_TYPES, { each: true })
  businessTypes?: string[];
  @ApiPropertyOptional({ enum: ShopStatus }) @IsOptional() @IsEnum(ShopStatus) status?: ShopStatus;
  @ApiPropertyOptional({ type: ShopContactInputDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => ShopContactInputDto)
  contact?: ShopContactInputDto;
  @ApiPropertyOptional({ type: ShopLocationInputDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => ShopLocationInputDto)
  location?: ShopLocationInputDto;
  @ApiPropertyOptional({ type: [ShopHoursInputDto], maxItems: SHOP_LIMITS.HOURS_ENTRIES })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(SHOP_LIMITS.HOURS_ENTRIES)
  @ValidateNested({ each: true })
  @Type(() => ShopHoursInputDto)
  openingHours?: ShopHoursInputDto[];
  @ApiPropertyOptional({ type: ShopSocialInputDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => ShopSocialInputDto)
  social?: ShopSocialInputDto;
  @ApiPropertyOptional({ maxLength: SHOP_LIMITS.URL })
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(SHOP_LIMITS.URL)
  googleReviewUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsString() defaultLanguage?: string;
  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(2)
  enabledLanguages?: string[];
  @ApiPropertyOptional({ nullable: true, example: "speedy-garage" })
  @IsOptional()
  @IsString()
  @MaxLength(100)
  trackitOrgSlug?: string | null;
  @ApiPropertyOptional({ nullable: true, description: "TrackIt org API key (write-only)" })
  @IsOptional()
  @IsString()
  @MaxLength(200)
  trackitApiKey?: string | null;
  @ApiPropertyOptional({ type: ShopAdminInputDto })
  @IsOptional()
  @ValidateNested()
  @Type(() => ShopAdminInputDto)
  admin?: ShopAdminInputDto;
}
export class UpdateShopDto extends PartialType(CreateShopDto) {}
export class ShopProfilePatchDto extends PartialType(CreateShopDto) {
  declare slug?: never;
  declare templateType?: never;
  declare businessType?: never;
  declare businessTypes?: never;
  declare status?: never;
  declare admin?: never;
}
export class CatalogCategoryInputDto {
  @ApiProperty({ type: Object }) @IsObject() name!: Record<string, string>;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) sortOrder?: number;
}
export class CatalogItemInputDto {
  @ApiPropertyOptional({ nullable: true }) @IsOptional() @IsMongoId() categoryId?: string | null;
  @ApiProperty({ type: Object }) @IsObject() name!: Record<string, string>;
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() description?: Record<
    string,
    string
  >;
  @ApiPropertyOptional({ type: Object }) @IsOptional() @IsObject() unit?: Record<string, string>;
  @ApiPropertyOptional({ minimum: 0 })
  @IsOptional()
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  price?: number;
  @ApiPropertyOptional({ maxLength: SHOP_LIMITS.URL })
  @IsOptional()
  @IsUrl({ protocols: ["http", "https"], require_protocol: true })
  @MaxLength(SHOP_LIMITS.URL)
  imageUrl?: string;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() available?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsBoolean() featured?: boolean;
  @ApiPropertyOptional() @IsOptional() @IsInt() @Min(0) sortOrder?: number;
  @ApiPropertyOptional({ type: [String], maxItems: SHOP_LIMITS.TAGS })
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(SHOP_LIMITS.TAGS)
  @IsString({ each: true })
  tags?: string[];
}
export class UpdateCatalogCategoryDto extends PartialType(CatalogCategoryInputDto) {}
export class UpdateCatalogItemDto extends PartialType(CatalogItemInputDto) {}
