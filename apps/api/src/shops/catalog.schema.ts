import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Schema as MongooseSchema, Types } from "mongoose";
import { SHOP_LIMITS } from "@chowk/shared";
import { isValidHttpUrl, isValidPrice } from "./validators";
export type CategoryDocument = HydratedDocument<CatalogCategory>;
export type ItemDocument = HydratedDocument<CatalogItem>;
@Schema({ collection: "catalogCategories", timestamps: true })
export class CatalogCategory {
  @Prop({ type: Types.ObjectId, required: true, index: true }) shopId!: Types.ObjectId;
  @Prop({ type: Object, required: true }) name!: Record<string, string>;
  @Prop({ default: 0 }) sortOrder!: number;
}
@Schema({ collection: "catalogItems", timestamps: true })
export class CatalogItem {
  @Prop({ type: Types.ObjectId, required: true }) shopId!: Types.ObjectId;
  @Prop({ type: MongooseSchema.Types.ObjectId, default: null }) categoryId!: Types.ObjectId | null;
  @Prop({ type: Object, required: true }) name!: Record<string, string>;
  @Prop({ type: Object }) description?: Record<string, string>;
  @Prop({ type: Object }) unit?: Record<string, string>;
  @Prop({ min: 0, validate: (v: number) => v == null || isValidPrice(v) })
  price?: number;
  @Prop({ maxlength: 500, validate: (v: string) => v == null || isValidHttpUrl(v) })
  imageUrl?: string;
  @Prop({ default: true }) available!: boolean;
  @Prop({ default: false }) featured!: boolean;
  @Prop({ default: 0 }) sortOrder!: number;
  @Prop({ type: [String], default: [], validate: (v: string[]) => v.length <= SHOP_LIMITS.TAGS })
  tags!: string[];
}
export const CategorySchema = SchemaFactory.createForClass(CatalogCategory);
export const ItemSchema = SchemaFactory.createForClass(CatalogItem);
CategorySchema.index({ shopId: 1, sortOrder: 1 });
ItemSchema.index({ shopId: 1, categoryId: 1, sortOrder: 1 });
