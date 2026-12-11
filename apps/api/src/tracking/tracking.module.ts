import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Shop, ShopSchema } from "../shops/shop.schema";
import { PublicTrackingController, TrackingController } from "./tracking.controller";
import {
  TrackingJob,
  TrackingJobSchema,
  TrackingWorkflow,
  TrackingWorkflowSchema,
} from "./tracking.schema";
import { TrackingService } from "./tracking.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Shop.name, schema: ShopSchema },
      { name: TrackingWorkflow.name, schema: TrackingWorkflowSchema },
      { name: TrackingJob.name, schema: TrackingJobSchema },
    ]),
  ],
  controllers: [TrackingController, PublicTrackingController],
  providers: [TrackingService],
})
export class TrackingModule {}
