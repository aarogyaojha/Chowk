import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { RefreshToken, RefreshTokenSchema } from "../auth/refresh-token.schema";
import { AuditModule } from "../audit/audit.module";
import { SettingsModule } from "../settings/settings.module";
import { Role, RoleSchema } from "../roles/role.schema";
import { User, UserSchema } from "../users/user.schema";
import { CatalogCategory, CategorySchema, CatalogItem, ItemSchema } from "./catalog.schema";
import { Shop, ShopSchema } from "./shop.schema";
import { PublicShopsController, ShopProfileController, ShopsController } from "./shops.controller";
import { ShopsService } from "./shops.service";
@Module({
  imports: [
    AuditModule,
    SettingsModule,
    MongooseModule.forFeature([
      { name: Shop.name, schema: ShopSchema },
      { name: CatalogCategory.name, schema: CategorySchema },
      { name: CatalogItem.name, schema: ItemSchema },
      { name: User.name, schema: UserSchema },
      { name: Role.name, schema: RoleSchema },
      { name: RefreshToken.name, schema: RefreshTokenSchema },
    ]),
  ],
  controllers: [ShopsController, ShopProfileController, PublicShopsController],
  providers: [ShopsService],
  exports: [ShopsService],
})
export class ShopsModule {}
