import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { AuthModule } from "../auth/auth.module";
import { Role, RoleSchema } from "../roles/role.schema";
import { User, UserSchema } from "./user.schema";
import { UsersController } from "./users.controller";
import { UsersService } from "./users.service";
import { SettingsModule } from "../settings/settings.module";
import { Shop, ShopSchema } from "../shops/shop.schema";

@Module({
  imports: [
    AuthModule,
    SettingsModule,
    MongooseModule.forFeature([
      { name: User.name, schema: UserSchema },
      { name: Role.name, schema: RoleSchema },
      { name: Shop.name, schema: ShopSchema },
    ]),
  ],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService, MongooseModule],
})
export class UsersModule {}
