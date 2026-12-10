import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
export type PlatformSettingDocument = HydratedDocument<PlatformSetting>;
@Schema({ collection: "platformSettings", timestamps: true })
export class PlatformSetting {
  @Prop({ type: String, default: "platform" }) _id!: string;
  @Prop({ type: Object, required: true }) selfRegistration!: { enabled: boolean };
  @Prop({ type: Object, required: true }) phone!: {
    enabled: boolean;
    verificationRequired?: boolean;
  };
  @Prop({ type: Object }) sms?: { enabled: boolean };
  @Prop({ type: Types.ObjectId, default: null }) updatedBy!: Types.ObjectId | null;
  createdAt!: Date;
  updatedAt!: Date;
}
export const PlatformSettingSchema = SchemaFactory.createForClass(PlatformSetting);
