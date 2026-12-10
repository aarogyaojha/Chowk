import { Module } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import type { AppConfig } from "../config";
import { SMS_PROVIDER } from "./sms-provider.interface";
import { createSmsProvider } from "./sms-provider.registry";

@Module({
  providers: [
    {
      provide: SMS_PROVIDER,
      inject: [ConfigService],
      useFactory: (config: ConfigService<AppConfig, true>) =>
        createSmsProvider(config.get("SMS_PROVIDER"), config.get("NODE_ENV")),
    },
  ],
  exports: [SMS_PROVIDER],
})
export class SmsModule {}
