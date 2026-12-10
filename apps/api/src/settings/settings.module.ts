import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { PlatformSetting, PlatformSettingSchema } from "./platform-setting.schema";
import { SettingsController } from "./settings.controller";
import { SettingsService } from "./settings.service";
@Module({
  imports: [
    MongooseModule.forFeature([{ name: PlatformSetting.name, schema: PlatformSettingSchema }]),
  ],
  controllers: [SettingsController],
  providers: [SettingsService],
  exports: [SettingsService, MongooseModule],
})
export class SettingsModule {}
