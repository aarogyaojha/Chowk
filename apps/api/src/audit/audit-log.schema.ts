import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";

export type AuditLogDocument = HydratedDocument<AuditLog>;

@Schema({ collection: "auditLogs", timestamps: { createdAt: true, updatedAt: false } })
export class AuditLog {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  actorId!: Types.ObjectId;

  @Prop({ type: String, required: true })
  action!: string;

  @Prop({ type: String, required: true })
  targetType!: string;

  @Prop({ type: Types.ObjectId, required: true })
  targetId!: Types.ObjectId;

  @Prop({ type: Types.ObjectId, default: null })
  shopId!: Types.ObjectId | null;

  @Prop({ type: Object, default: {} })
  changes!: Record<string, unknown>;

  @Prop({ type: String, required: true })
  requestId!: string;

  createdAt!: Date;
}

export const AuditLogSchema = SchemaFactory.createForClass(AuditLog);
AuditLogSchema.index({ targetType: 1, targetId: 1, createdAt: -1 });
AuditLogSchema.index({ shopId: 1, createdAt: -1 });
