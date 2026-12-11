import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument } from "mongoose";
import { BUSINESS_TYPES, SHOP_LIMITS, type BusinessType } from "@chowk/shared";
import { isValidHttpUrl } from "../shops/validators";

export type AdDocument = HydratedDocument<Ad>;

@Schema({ collection: "ads", timestamps: true, strict: true })
export class Ad {
  @Prop({ type: Object, required: true })
  title!: Record<string, string>;

  @Prop({
    required: true,
    maxlength: SHOP_LIMITS.URL,
    validate: (v: string) => isValidHttpUrl(v),
  })
  imageUrl!: string;

  @Prop({
    required: true,
    maxlength: SHOP_LIMITS.URL,
    validate: (v: string) => isValidHttpUrl(v),
  })
  linkUrl!: string;

  @Prop({ type: String, required: true, enum: BUSINESS_TYPES, index: true })
  advertiserBusinessType!: BusinessType;

  @Prop({ default: true, index: true })
  active!: boolean;

  @Prop({ type: Date, default: null })
  startsAt!: Date | null;

  @Prop({ type: Date, default: null })
  endsAt!: Date | null;
}

export const AdSchema = SchemaFactory.createForClass(Ad);
