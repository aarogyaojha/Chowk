import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type OtpChallengeDocument = HydratedDocument<OtpChallenge>;

export const OTP_PURPOSE_PHONE_VERIFY = "PHONE_VERIFY" as const;

@Schema({ collection: "otpChallenges", timestamps: { createdAt: true, updatedAt: false } })
export class OtpChallenge {
  @Prop({ type: Types.ObjectId, required: true })
  userId!: Types.ObjectId;

  @Prop({ type: String, enum: [OTP_PURPOSE_PHONE_VERIFY], required: true })
  purpose!: typeof OTP_PURPOSE_PHONE_VERIFY;

  @Prop({ type: String, required: true })
  phone!: string;

  @Prop({ type: String, required: true })
  codeHash!: string;

  @Prop({ type: Number, default: 0 })
  attempts!: number;

  @Prop({ type: Date, required: true })
  expiresAt!: Date;

  @Prop({ type: Date, default: null })
  consumedAt!: Date | null;

  createdAt!: Date;
}

export const OtpChallengeSchema = SchemaFactory.createForClass(OtpChallenge);

OtpChallengeSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
OtpChallengeSchema.index({ userId: 1, createdAt: -1 });
