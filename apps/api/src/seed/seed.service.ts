import { Injectable, Logger, OnApplicationBootstrap } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectModel } from "@nestjs/mongoose";
import * as argon2 from "argon2";
import { Model } from "mongoose";
import { RoleScope, SYSTEM_ROLE_SLUGS, UserStatus, WILDCARD_PERMISSION } from "@chowk/shared";
import { Role, type RoleDocument } from "../roles/role.schema";
import { User, type UserDocument } from "../users/user.schema";
import { PlatformSetting, type PlatformSettingDocument } from "../settings/platform-setting.schema";
import { DEFAULT_PLATFORM_SETTINGS } from "@chowk/shared";

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectModel(Role.name) private readonly roleModel: Model<RoleDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(PlatformSetting.name)
    private readonly settingsModel: Model<PlatformSettingDocument>,
    private readonly configService: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seed();
  }

  async seed(): Promise<void> {
    await this.settingsModel
      .updateOne(
        { _id: "platform" },
        { $setOnInsert: { ...DEFAULT_PLATFORM_SETTINGS, updatedBy: null } },
        { upsert: true },
      )
      .exec();
    const superadminRole = await this.ensureSystemRole({
      name: "Superadmin",
      slug: SYSTEM_ROLE_SLUGS.SUPERADMIN,
      description: "Platform superadmin with full access",
      scope: RoleScope.PLATFORM,
      permissions: [WILDCARD_PERMISSION],
    });

    await this.ensureSystemRole({
      name: "Shop Admin",
      slug: SYSTEM_ROLE_SLUGS.SHOP_ADMIN,
      description: "Shop administrator",
      scope: RoleScope.SHOP,
      permissions: [
        "catalog:read",
        "catalog:create",
        "catalog:update",
        "catalog:delete",
        "shop-profile:read",
        "shop-profile:update",
        "tracking:read",
        "tracking:create",
        "tracking:update",
        "tracking:delete",
      ],
    });

    const existingSuperadmin = await this.userModel
      .findOne({ roleIds: superadminRole._id, deletedAt: null })
      .lean()
      .exec();

    if (!existingSuperadmin) {
      const email = this.configService.getOrThrow<string>("SUPERADMIN_EMAIL").trim().toLowerCase();
      const password = this.configService.getOrThrow<string>("SUPERADMIN_PASSWORD");
      const passwordHash = await argon2.hash(password, { type: argon2.argon2id });

      await this.userModel.create({
        email,
        passwordHash,
        name: "Superadmin",
        status: UserStatus.ACTIVE,
        shopId: null,
        roleIds: [superadminRole._id],
        grantedPermissions: [],
        deniedPermissions: [],
      });
      this.logger.log(`Seeded initial superadmin user (${email})`);
    }
  }

  private async ensureSystemRole(input: {
    name: string;
    slug: string;
    description: string;
    scope: RoleScope;
    permissions: string[];
  }): Promise<RoleDocument> {
    const existing = await this.roleModel.findOne({ slug: input.slug }).exec();
    if (existing) {
      if (input.slug === SYSTEM_ROLE_SLUGS.SHOP_ADMIN) {
        existing.permissions = [...new Set([...existing.permissions, ...input.permissions])];
        await existing.save();
      }
      return existing;
    }
    return this.roleModel.create({
      ...input,
      isSystem: true,
    });
  }
}
