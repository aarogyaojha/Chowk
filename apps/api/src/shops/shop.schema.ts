import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import {
  BUSINESS_TYPES,
  DEFAULT_LANGUAGE,
  ShopStatus,
  THEME_COLOR_REGEX,
  TemplateType,
} from "@chowk/shared";
import { isValidHttpUrl } from "./validators";
export type ShopDocument = HydratedDocument<Shop>;
@Schema({ _id: false })
export class ShopContact {
  @Prop() phone?: string;
  @Prop() whatsapp?: string;
  @Prop() email?: string;
}
@Schema({ _id: false })
export class ShopHours {
  @Prop({ min: 0, max: 6, required: true }) day!: number;
  @Prop({ match: /^([01]\d|2[0-3]):[0-5]\d/, required: true }) open!: string;
  @Prop({ match: /^([01]\d|2[0-3]):[0-5]\d/, required: true }) close!: string;
  @Prop({ default: false }) closed!: boolean;
}
@Schema({ _id: false })
export class WhatWeDoExample {
  @Prop({ default: true }) visible!: boolean;
  @Prop({ maxlength: 50 }) icon?: string;
  @Prop({ maxlength: 500, validate: (v: string) => v == null || isValidHttpUrl(v) })
  imageUrl?: string;
  @Prop({ type: Object, required: true }) title!: Record<string, string>;
  @Prop({ type: Object, required: true }) subtitle!: Record<string, string>;
  @Prop({ type: String, default: null }) categoryId?: string | null;
  @Prop({ default: 0 }) sortOrder!: number;
}
@Schema({ _id: false })
export class WhatWeDoSection {
  @Prop({ default: true }) visible!: boolean;
  @Prop({ type: Object }) heading?: Record<string, string>;
  @Prop({ type: Object }) body?: Record<string, string>;
  @Prop({ type: [WhatWeDoExample], default: [] }) examples!: WhatWeDoExample[];
}
@Schema({ _id: false })
export class OurStorySection {
  @Prop({ default: true }) visible!: boolean;
  @Prop({ type: Object }) heading?: Record<string, string>;
  @Prop({ type: Object }) body?: Record<string, string>;
  @Prop({ maxlength: 500, validate: (v: string) => v == null || isValidHttpUrl(v) })
  imageUrl?: string;
  @Prop({ type: Object }) buttonLabel?: Record<string, string>;
}
@Schema({ _id: false })
export class HowTrackingStep {
  @Prop({ default: true }) visible!: boolean;
  @Prop({ type: Object, required: true }) title!: Record<string, string>;
  @Prop({ type: Object, required: true }) subtitle!: Record<string, string>;
  @Prop({ default: 0 }) sortOrder!: number;
}
@Schema({ _id: false })
export class HowTrackingWorksSection {
  @Prop({ default: true }) visible!: boolean;
  @Prop({ type: Object }) heading?: Record<string, string>;
  @Prop({ type: [HowTrackingStep], default: [] }) steps!: HowTrackingStep[];
}
@Schema({ collection: "shops", timestamps: true, strict: true })
export class Shop {
  @Prop({ required: true, trim: true, lowercase: true }) slug!: string;
  @Prop({ type: Object, required: true }) name!: Record<string, string>;
  @Prop({ type: Object }) shortDescription?: Record<string, string>;
  @Prop({ type: Object }) welcome?: Record<string, string>;
  @Prop({ type: Object }) about?: Record<string, string>;
  @Prop({ type: Object }) whatWeDo?: Record<string, string>;
  @Prop({ type: WhatWeDoSection }) whatWeDoSection?: WhatWeDoSection;
  @Prop({ type: Object }) story?: Record<string, string>;
  @Prop({ type: OurStorySection }) ourStorySection?: OurStorySection;
  @Prop({ type: HowTrackingWorksSection }) howTrackingWorksSection?: HowTrackingWorksSection;
  @Prop({ maxlength: 500, validate: (v: string) => v == null || isValidHttpUrl(v) })
  logoUrl?: string;
  @Prop({ maxlength: 500, validate: (v: string) => v == null || isValidHttpUrl(v) })
  heroImageUrl?: string;
  @Prop({ match: THEME_COLOR_REGEX })
  themeColor?: string;
  @Prop({ type: String, required: true, enum: Object.values(TemplateType), immutable: true })
  templateType!: TemplateType;
  @Prop({ type: String, required: true, enum: BUSINESS_TYPES }) businessType!: string;
  @Prop({ type: [String], enum: BUSINESS_TYPES, default: undefined }) businessTypes?: string[];
  @Prop({ type: String, enum: Object.values(ShopStatus), default: ShopStatus.ACTIVE, index: true })
  status!: ShopStatus;
  @Prop({ type: ShopContact }) contact?: ShopContact;
  @Prop({ type: Object }) location?: Record<string, unknown>;
  @Prop({ type: [ShopHours], default: [] }) openingHours!: ShopHours[];
  @Prop({ type: Object }) social?: Record<string, string>;
  @Prop({ maxlength: 500, validate: (v: string) => v == null || isValidHttpUrl(v) })
  googleReviewUrl?: string;
  @Prop({ default: DEFAULT_LANGUAGE }) defaultLanguage!: string;
  @Prop({ type: [String], default: ["en"] }) enabledLanguages!: string[];
  @Prop({ type: String, default: null, trim: true, lowercase: true })
  trackitOrgSlug?: string | null;
  @Prop({ type: String, default: null, select: false })
  trackitApiKeyEncrypted?: string | null;
  @Prop({ type: String, default: null })
  trackitApiKeyPrefix?: string | null;
  @Prop({ type: Types.ObjectId, default: null }) createdBy!: Types.ObjectId | null;
  @Prop({ type: Date, default: null, index: true }) deletedAt!: Date | null;
}
export const ShopSchema = SchemaFactory.createForClass(Shop);
ShopSchema.index(
  { slug: 1 },
  { unique: true, partialFilterExpression: { deletedAt: { $type: "null" } } },
);
