import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Shop, ShopSchema } from "../shops/shop.schema";
import { Ad, AdSchema } from "./ad.schema";
import { AdsController, PublicAdsController } from "./ads.controller";
import { AdsService } from "./ads.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Ad.name, schema: AdSchema },
      { name: Shop.name, schema: ShopSchema },
    ]),
  ],
  controllers: [AdsController, PublicAdsController],
  providers: [AdsService],
})
export class AdsModule {}
