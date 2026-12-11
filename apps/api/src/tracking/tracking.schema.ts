import { Prop, Schema, SchemaFactory } from "@nestjs/mongoose";
import { HydratedDocument, Types } from "mongoose";
import { TrackingStatus } from "@chowk/shared";

export type TrackingWorkflowDocument = HydratedDocument<TrackingWorkflow>;
export type TrackingJobDocument = HydratedDocument<TrackingJob>;

export const DEFAULT_TRACKING_STEPS = [
  { key: "received", name: { en: "Received", ne: "प्राप्त भयो" } },
  { key: "in_progress", name: { en: "In progress", ne: "काम हुँदैछ" } },
  { key: "ready", name: { en: "Ready", ne: "तयार भयो" } },
  { key: "delivered", name: { en: "Delivered", ne: "हस्तान्तरण भयो" } },
];

@Schema({ _id: false })
export class TrackingStepSubdoc {
  @Prop({ required: true, trim: true })
  key!: string;

  @Prop({ type: Object, required: true })
  name!: Record<string, string>;
}

@Schema({ collection: "trackingWorkflows", timestamps: true, strict: true })
export class TrackingWorkflow {
  @Prop({ type: Types.ObjectId, required: true, unique: true })
  shopId!: Types.ObjectId;

  @Prop({ type: [TrackingStepSubdoc], required: true })
  steps!: TrackingStepSubdoc[];
}

export const TrackingWorkflowSchema = SchemaFactory.createForClass(TrackingWorkflow);

@Schema({ _id: false })
export class TrackingHistorySubdoc {
  @Prop({ required: true })
  step!: string;

  @Prop({ type: Date, required: true })
  at!: Date;

  @Prop()
  note?: string;
}

@Schema({ collection: "trackingJobs", timestamps: true, strict: true })
export class TrackingJob {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  shopId!: Types.ObjectId;

  @Prop({ required: true, trim: true, uppercase: true })
  trackingNo!: string;

  @Prop({ trim: true })
  customerName?: string;

  @Prop({ required: true, trim: true })
  customerPhone!: string;

  @Prop({ required: true, trim: true })
  title!: string;

  @Prop({ required: true })
  currentStep!: string;

  @Prop({ type: [TrackingHistorySubdoc], default: [] })
  history!: TrackingHistorySubdoc[];

  @Prop({
    type: String,
    enum: Object.values(TrackingStatus),
    default: TrackingStatus.OPEN,
    index: true,
  })
  status!: TrackingStatus;

  @Prop({ min: 0 })
  price?: number;

  @Prop({ trim: true })
  billNote?: string;

  @Prop({ type: Date, default: null })
  completedAt!: Date | null;
}

export const TrackingJobSchema = SchemaFactory.createForClass(TrackingJob);
TrackingJobSchema.index({ shopId: 1, trackingNo: 1 }, { unique: true });
TrackingJobSchema.index({ shopId: 1, customerPhone: 1, createdAt: -1 });
