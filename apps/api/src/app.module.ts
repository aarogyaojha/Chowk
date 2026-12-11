import { Module } from "@nestjs/common";
import { APP_GUARD } from "@nestjs/core";
import { ConfigModule, ConfigService } from "@nestjs/config";
import { MongooseModule } from "@nestjs/mongoose";
import { ThrottlerGuard, ThrottlerModule } from "@nestjs/throttler";
import { AuditModule } from "./audit/audit.module";
import { AdsModule } from "./ads/ads.module";
import { AuthModule } from "./auth/auth.module";
import { JwtAuthGuard } from "./auth/guards/jwt-auth.guard";
import { PermissionsGuard } from "./auth/guards/permissions.guard";
import { envSchema } from "./config";
import { DatabaseModule } from "./database/database.module";
import { HealthModule } from "./health/health.module";
import { PermissionsModule } from "./permissions/permissions.module";
import { THROTTLE_LIMIT, THROTTLE_TTL_MS } from "./rate-limit.constants";
import { RolesModule } from "./roles/roles.module";
import { SeedModule } from "./seed/seed.module";
import { UsersModule } from "./users/users.module";
import { SettingsModule } from "./settings/settings.module";
import { ShopsModule } from "./shops/shops.module";
import { TrackingModule } from "./tracking/tracking.module";

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true, validate: (env) => envSchema.parse(env) }),
    ThrottlerModule.forRoot([{ ttl: THROTTLE_TTL_MS, limit: THROTTLE_LIMIT }]),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({ uri: config.getOrThrow<string>("MONGODB_URI") }),
    }),
    DatabaseModule,
    AuditModule,
    AuthModule,
    UsersModule,
    SettingsModule,
    ShopsModule,
    AdsModule,
    TrackingModule,
    RolesModule,
    PermissionsModule,
    SeedModule,
    HealthModule,
  ],
  providers: [
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
})
export class AppModule {}
