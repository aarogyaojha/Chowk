import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Role, RoleSchema } from "../roles/role.schema";
import { User, UserSchema } from "../users/user.schema";
import { PlatformSetting, PlatformSettingSchema } from "../settings/platform-setting.schema";
import { SeedService } from "./seed.service";

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Role.name, schema: RoleSchema },
      { name: User.name, schema: UserSchema },
      { name: PlatformSetting.name, schema: PlatformSettingSchema },
    ]),
  ],
  providers: [SeedService],
  exports: [SeedService],
})
export class SeedModule {}
