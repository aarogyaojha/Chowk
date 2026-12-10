import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import * as argon2 from "argon2";
import { Model, QueryFilter, Types } from "mongoose";
import {
  isPermissionAllowedForScope,
  isValidPermission,
  normalizePhone,
  RoleScope,
  SYSTEM_ROLE_SLUGS,
  UserStatus,
  WILDCARD_PERMISSION,
  type UserDto,
} from "@chowk/shared";
import { AuditService } from "../audit/audit.service";
import { toUserDto } from "../auth/auth.service";
import type { AuthenticatedUser } from "../auth/auth.types";
import { RefreshTokenService } from "../auth/refresh-token.service";
import { AppException } from "../common/app-exception";
import { assertSameShopOrPlatform, resolveScopedShopId } from "../common/helpers/scope.helper";
import { paginated, type PaginatedResult } from "../common/interceptors/response.interceptor";
import { Role, type RoleDocument } from "../roles/role.schema";
import type {
  AssignUserPermissionsDto,
  AssignUserRolesDto,
  CreateUserDto,
  ListUsersQueryDto,
  UpdateUserDto,
  ApproveUserDto,
} from "./dto/user.dto";
import { User, type UserDocument } from "./user.schema";
import { SettingsService } from "../settings/settings.service";
import { Shop, ShopDocument } from "../shops/shop.schema";
import { TemplateType } from "@chowk/shared";

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Role.name) private readonly roleModel: Model<RoleDocument>,
    @InjectModel(Shop.name) private readonly shopModel: Model<ShopDocument>,
    private readonly auditService: AuditService,
    private readonly refreshTokenService: RefreshTokenService,
    private readonly settingsService: SettingsService,
  ) {}

  private async assertAssignableShop(shopId: string): Promise<void> {
    if (!Types.ObjectId.isValid(shopId)) throw new AppException("SHOP_NOT_FOUND");
    const shop = await this.shopModel
      .findOne({ _id: shopId, deletedAt: null })
      .select("templateType")
      .lean()
      .exec();
    if (!shop) throw new AppException("SHOP_NOT_FOUND");
    if (shop.templateType === TemplateType.GENERAL)
      throw new AppException("SHOP_ADMIN_NOT_ALLOWED");
  }

  async approve(
    id: string,
    dto: ApproveUserDto,
    actor: AuthenticatedUser,
    requestId: string,
  ): Promise<UserDto> {
    const user = await this.findByIdOrThrow(id);
    if (user.status !== UserStatus.PENDING) throw new AppException("USER_NOT_PENDING");
    if (!Types.ObjectId.isValid(dto.shopId)) throw new AppException("USER_SCOPE_INVALID");
    await this.assertAssignableShop(dto.shopId);
    const roleIds = dto.roleIds ?? [];
    const roles = roleIds.length
      ? await this.loadAndValidateRoles(roleIds, RoleScope.SHOP)
      : await this.loadAndValidateRoles([await this.defaultShopAdminId()], RoleScope.SHOP);
    this.assertCanAssign(actor, roles, []);
    const result = await this.userModel
      .updateOne(
        { _id: user._id, status: UserStatus.PENDING, deletedAt: null },
        {
          $set: {
            status: UserStatus.ACTIVE,
            shopId: new Types.ObjectId(dto.shopId),
            roleIds: roles.map((r) => r._id),
          },
        },
      )
      .exec();
    if (result.modifiedCount !== 1) throw new AppException("USER_NOT_PENDING");
    await this.auditService.log({
      actorId: actor.id,
      action: "USER_APPROVE",
      targetType: "USER",
      targetId: id,
      shopId: dto.shopId,
      changes: { status: UserStatus.ACTIVE, shopId: dto.shopId, roleIds },
      requestId,
    });
    return toUserDto(await this.findByIdOrThrow(id));
  }

  async reject(
    id: string,
    reason: string | undefined,
    actor: AuthenticatedUser,
    requestId: string,
  ): Promise<{ deleted: true }> {
    const user = await this.findByIdOrThrow(id);
    if (user.status !== UserStatus.PENDING) throw new AppException("USER_NOT_PENDING");
    const result = await this.userModel
      .updateOne(
        { _id: user._id, status: UserStatus.PENDING, deletedAt: null },
        { $set: { deletedAt: new Date() } },
      )
      .exec();
    if (result.modifiedCount !== 1) throw new AppException("USER_NOT_PENDING");
    await this.refreshTokenService.revokeAllForUser(user._id);
    await this.auditService.log({
      actorId: actor.id,
      action: "USER_REJECT",
      targetType: "USER",
      targetId: id,
      shopId: null,
      changes: { reason: reason ?? null, deletedAt: new Date().toISOString() },
      requestId,
    });
    return { deleted: true };
  }

  private async defaultShopAdminId(): Promise<string> {
    const role = await this.roleModel
      .findOne({ slug: SYSTEM_ROLE_SLUGS.SHOP_ADMIN, scope: RoleScope.SHOP })
      .exec();
    if (!role) throw new AppException("ROLE_NOT_FOUND");
    return role._id.toString();
  }

  async findAll(
    query: ListUsersQueryDto,
    actor: AuthenticatedUser,
  ): Promise<PaginatedResult<UserDto[]>> {
    const filter: QueryFilter<UserDocument> = { deletedAt: null };

    if (actor.shopId !== null) {
      filter.shopId = new Types.ObjectId(actor.shopId);
    } else if (query.shopId !== undefined) {
      filter.shopId = new Types.ObjectId(query.shopId);
    }

    if (query.status) {
      filter.status = query.status;
    }

    if (query.role) {
      if (Types.ObjectId.isValid(query.role)) {
        filter.roleIds = new Types.ObjectId(query.role);
      } else {
        const roleDoc = await this.roleModel
          .findOne({ slug: query.role.trim().toLowerCase() })
          .lean()
          .exec();
        if (!roleDoc) {
          return paginated([], {
            page: query.page,
            limit: query.limit,
            total: 0,
            totalPages: 0,
          });
        }
        filter.roleIds = roleDoc._id;
      }
    }

    const sortField = query.sort === "name" || query.sort === "email" ? query.sort : "createdAt";
    const sortDir = query.order === "asc" ? 1 : -1;
    const skip = (query.page - 1) * query.limit;

    const [users, total] = await Promise.all([
      this.userModel
        .find(filter)
        .sort({ [sortField]: sortDir })
        .skip(skip)
        .limit(query.limit)
        .exec(),
      this.userModel.countDocuments(filter).exec(),
    ]);

    return paginated(users.map(toUserDto), {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: total === 0 ? 0 : Math.ceil(total / query.limit),
    });
  }

  async findOne(id: string, actor: AuthenticatedUser): Promise<UserDto> {
    const user = await this.findByIdOrThrow(id);
    assertSameShopOrPlatform(actor, user.shopId ? user.shopId.toString() : null);
    return toUserDto(user);
  }

  async create(dto: CreateUserDto, actor: AuthenticatedUser, requestId: string): Promise<UserDto> {
    const scopedShopId = resolveScopedShopId(actor, dto.shopId ?? null);
    if (scopedShopId !== null && !Types.ObjectId.isValid(scopedShopId)) {
      throw new AppException("USER_SCOPE_INVALID");
    }
    if (scopedShopId !== null) await this.assertAssignableShop(scopedShopId);

    const email = dto.email.trim().toLowerCase();
    const existingEmail = await this.userModel.findOne({ email, deletedAt: null }).lean().exec();
    if (existingEmail) {
      throw new AppException("USER_EMAIL_TAKEN");
    }

    let normalizedPhone: string | undefined;
    if (dto.phone !== undefined && dto.phone.trim() !== "") {
      if (!(await this.settingsService.get()).phone.enabled)
        throw new AppException("PHONE_DISABLED");
      const phone = normalizePhone(dto.phone);
      if (!phone) {
        throw new AppException("COMMON_VALIDATION_FAILED", [
          { field: "phone", message: "Invalid phone number" },
        ]);
      }
      const existingPhone = await this.userModel.findOne({ phone, deletedAt: null }).lean().exec();
      if (existingPhone) {
        throw new AppException("USER_PHONE_TAKEN");
      }
      normalizedPhone = phone;
    }

    const targetScope = scopedShopId !== null ? RoleScope.SHOP : RoleScope.PLATFORM;
    const roleIds = dto.roleIds ?? [];
    const roles = await this.loadAndValidateRoles(roleIds, targetScope);
    const grantedPermissions = dto.grantedPermissions ?? [];
    const deniedPermissions = dto.deniedPermissions ?? [];

    this.validateDirectPermissions(grantedPermissions, targetScope);
    this.validateDirectPermissions(deniedPermissions, targetScope);
    this.assertCanAssign(actor, roles, grantedPermissions);

    const passwordHash = await argon2.hash(dto.password, { type: argon2.argon2id });

    let created: UserDocument;
    try {
      created = await this.userModel.create({
        email,
        ...(normalizedPhone ? { phone: normalizedPhone } : {}),
        passwordHash,
        name: dto.name.trim(),
        status: dto.status ?? UserStatus.ACTIVE,
        shopId: scopedShopId ? new Types.ObjectId(scopedShopId) : null,
        roleIds: roles.map((r) => r._id),
        grantedPermissions,
        deniedPermissions,
      });
    } catch (error) {
      rethrowUserDuplicateKey(error);
    }

    await this.auditService.log({
      actorId: actor.id,
      action: "USER_CREATE",
      targetType: "USER",
      targetId: created._id.toString(),
      shopId: scopedShopId,
      changes: {
        email: created.email,
        name: created.name,
        status: created.status,
        shopId: scopedShopId,
        roleIds,
      },
      requestId,
    });

    return toUserDto(created);
  }

  async update(
    id: string,
    dto: UpdateUserDto,
    actor: AuthenticatedUser,
    requestId: string,
  ): Promise<UserDto> {
    const user = await this.findByIdOrThrow(id);
    assertSameShopOrPlatform(actor, user.shopId ? user.shopId.toString() : null);

    if (dto.shopId !== undefined && actor.shopId !== null && dto.shopId !== actor.shopId)
      throw new AppException("SHOP_NOT_FOUND");
    if (dto.shopId !== undefined && dto.shopId !== null)
      await this.assertAssignableShop(dto.shopId);

    if (dto.email !== undefined) {
      const email = dto.email.trim().toLowerCase();
      if (email !== user.email) {
        const duplicate = await this.userModel
          .findOne({ email, deletedAt: null, _id: { $ne: user._id } })
          .lean()
          .exec();
        if (duplicate) {
          throw new AppException("USER_EMAIL_TAKEN");
        }
        user.email = email;
      }
    }

    if (dto.phone !== undefined) {
      if (dto.phone === null || dto.phone.trim() === "") {
        if (user.phone) user.phoneVerifiedAt = null;
        user.phone = undefined;
      } else {
        const phone = normalizePhone(dto.phone);
        if (!phone) {
          throw new AppException("COMMON_VALIDATION_FAILED", [
            { field: "phone", message: "Invalid phone number" },
          ]);
        }
        if (!(await this.settingsService.get()).phone.enabled && phone !== user.phone) {
          throw new AppException("PHONE_DISABLED");
        }
        const duplicate = await this.userModel
          .findOne({ phone, deletedAt: null, _id: { $ne: user._id } })
          .lean()
          .exec();
        if (duplicate) {
          throw new AppException("USER_PHONE_TAKEN");
        }
        if (phone !== user.phone) user.phoneVerifiedAt = null;
        user.phone = phone;
      }
    }

    let shouldRevokeTokens = false;

    if (dto.status !== undefined && dto.status !== user.status) {
      if (dto.status === UserStatus.DISABLED || dto.status === UserStatus.PENDING) {
        if (user._id.toString() === actor.id) {
          throw new AppException("AUTH_FORBIDDEN", undefined, "Cannot disable your own account");
        }
        await this.assertNotLastActiveSuperadmin(user);
        shouldRevokeTokens = true;
      }
      user.status = dto.status;
    }

    if (dto.name !== undefined) {
      user.name = dto.name.trim();
    }

    if (dto.shopId !== undefined)
      user.shopId = dto.shopId === null ? null : new Types.ObjectId(dto.shopId);

    if (dto.password !== undefined) {
      user.passwordHash = await argon2.hash(dto.password, { type: argon2.argon2id });
      shouldRevokeTokens = true;
    }

    try {
      await user.save();
    } catch (error) {
      rethrowUserDuplicateKey(error);
    }

    if (shouldRevokeTokens) {
      await this.refreshTokenService.revokeAllForUser(user._id);
    }

    await this.auditService.log({
      actorId: actor.id,
      action: "USER_UPDATE",
      targetType: "USER",
      targetId: user._id.toString(),
      shopId: user.shopId ? user.shopId.toString() : null,
      changes: {
        ...(dto.email !== undefined ? { email: user.email } : {}),
        ...(dto.phone !== undefined ? { phone: user.phone ?? null } : {}),
        ...(dto.name !== undefined ? { name: user.name } : {}),
        ...(dto.status !== undefined ? { status: user.status } : {}),
        ...(dto.password !== undefined ? { passwordChanged: true } : {}),
      },
      requestId,
    });

    return toUserDto(user);
  }

  async remove(
    id: string,
    actor: AuthenticatedUser,
    requestId: string,
  ): Promise<{ deleted: true }> {
    const user = await this.findByIdOrThrow(id);
    assertSameShopOrPlatform(actor, user.shopId ? user.shopId.toString() : null);
    if (user._id.toString() === actor.id) {
      throw new AppException("AUTH_FORBIDDEN", undefined, "Cannot delete your own account");
    }
    await this.assertNotLastActiveSuperadmin(user);

    user.deletedAt = new Date();
    try {
      await user.save();
    } catch (error) {
      rethrowUserDuplicateKey(error);
    }
    await this.refreshTokenService.revokeAllForUser(user._id);

    await this.auditService.log({
      actorId: actor.id,
      action: "USER_DELETE",
      targetType: "USER",
      targetId: user._id.toString(),
      shopId: user.shopId ? user.shopId.toString() : null,
      changes: { deletedAt: user.deletedAt.toISOString() },
      requestId,
    });

    return { deleted: true };
  }

  async assignRoles(
    id: string,
    dto: AssignUserRolesDto,
    actor: AuthenticatedUser,
    requestId: string,
  ): Promise<UserDto> {
    const user = await this.findByIdOrThrow(id);
    assertSameShopOrPlatform(actor, user.shopId ? user.shopId.toString() : null);

    const targetScope = user.shopId !== null ? RoleScope.SHOP : RoleScope.PLATFORM;
    const roles = await this.loadAndValidateRoles(dto.roleIds, targetScope);
    if (user._id.toString() === actor.id && roles.length === 0) {
      throw new AppException(
        "AUTH_FORBIDDEN",
        undefined,
        "Cannot remove all roles from your own account",
      );
    }
    this.assertCanAssign(actor, roles, []);

    const superadminRole = await this.roleModel
      .findOne({ slug: SYSTEM_ROLE_SLUGS.SUPERADMIN })
      .lean()
      .exec();
    if (superadminRole) {
      const hadSuperadmin = user.roleIds.some((rid) => rid.equals(superadminRole._id));
      const keepsSuperadmin = roles.some((r) => r._id.equals(superadminRole._id));
      if (hadSuperadmin && !keepsSuperadmin) {
        await this.assertNotLastActiveSuperadmin(user);
      }
    }

    user.roleIds = roles.map((r) => r._id);
    try {
      await user.save();
    } catch (error) {
      rethrowUserDuplicateKey(error);
    }
    await this.refreshTokenService.revokeAllForUser(user._id);

    await this.auditService.log({
      actorId: actor.id,
      action: "USER_ASSIGN_ROLES",
      targetType: "USER",
      targetId: user._id.toString(),
      shopId: user.shopId ? user.shopId.toString() : null,
      changes: { roleIds: dto.roleIds },
      requestId,
    });

    return toUserDto(user);
  }

  async assignPermissions(
    id: string,
    dto: AssignUserPermissionsDto,
    actor: AuthenticatedUser,
    requestId: string,
  ): Promise<UserDto> {
    const user = await this.findByIdOrThrow(id);
    assertSameShopOrPlatform(actor, user.shopId ? user.shopId.toString() : null);

    const targetScope = user.shopId !== null ? RoleScope.SHOP : RoleScope.PLATFORM;
    this.validateDirectPermissions(dto.grant, targetScope);
    this.validateDirectPermissions(dto.deny, targetScope);
    this.assertCanAssign(actor, [], dto.grant);

    user.grantedPermissions = dto.grant;
    user.deniedPermissions = dto.deny;
    try {
      await user.save();
    } catch (error) {
      rethrowUserDuplicateKey(error);
    }

    await this.auditService.log({
      actorId: actor.id,
      action: "USER_ASSIGN_PERMISSIONS",
      targetType: "USER",
      targetId: user._id.toString(),
      shopId: user.shopId ? user.shopId.toString() : null,
      changes: { grant: dto.grant, deny: dto.deny },
      requestId,
    });

    return toUserDto(user);
  }

  private async findByIdOrThrow(id: string): Promise<UserDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppException("USER_NOT_FOUND");
    }
    const user = await this.userModel.findOne({ _id: id, deletedAt: null }).exec();
    if (!user) {
      throw new AppException("USER_NOT_FOUND");
    }
    return user;
  }

  private async loadAndValidateRoles(
    roleIds: string[],
    targetScope: RoleScope,
  ): Promise<RoleDocument[]> {
    if (roleIds.length === 0) {
      return [];
    }
    const objectIds = roleIds.map((id) => {
      if (!Types.ObjectId.isValid(id)) {
        throw new AppException("ROLE_NOT_FOUND");
      }
      return new Types.ObjectId(id);
    });

    const roles = await this.roleModel.find({ _id: { $in: objectIds } }).exec();
    if (roles.length !== objectIds.length) {
      throw new AppException("ROLE_NOT_FOUND");
    }

    for (const role of roles) {
      if (role.scope !== targetScope) {
        throw new AppException("USER_SCOPE_INVALID");
      }
    }

    return roles;
  }

  private validateDirectPermissions(permissions: string[], targetScope: RoleScope): void {
    for (const perm of permissions) {
      if (!isValidPermission(perm)) {
        throw new AppException("PERMISSION_UNKNOWN");
      }
      if (!isPermissionAllowedForScope(perm, targetScope)) {
        throw new AppException("USER_SCOPE_INVALID");
      }
    }
  }

  assertCanAssign(
    actor: AuthenticatedUser,
    roles: readonly RoleDocument[],
    grantedPermissions: readonly string[],
  ): void {
    if (actor.effectivePermissions.includes(WILDCARD_PERMISSION)) {
      return;
    }

    const actorPerms = new Set(actor.effectivePermissions);

    for (const role of roles) {
      for (const perm of role.permissions) {
        if (perm === WILDCARD_PERMISSION || !actorPerms.has(perm)) {
          throw new AppException("AUTH_FORBIDDEN");
        }
      }
    }

    for (const perm of grantedPermissions) {
      if (perm === WILDCARD_PERMISSION || !actorPerms.has(perm)) {
        throw new AppException("AUTH_FORBIDDEN");
      }
    }
  }

  private async assertNotLastActiveSuperadmin(user: UserDocument): Promise<void> {
    if (user.status !== UserStatus.ACTIVE) {
      return;
    }
    const superadminRole = await this.roleModel
      .findOne({ slug: SYSTEM_ROLE_SLUGS.SUPERADMIN })
      .lean()
      .exec();
    if (!superadminRole) {
      return;
    }
    const isSuperadmin = user.roleIds.some((rid) => rid.equals(superadminRole._id));
    if (!isSuperadmin) {
      return;
    }

    const otherActiveCount = await this.userModel
      .countDocuments({
        _id: { $ne: user._id },
        roleIds: superadminRole._id,
        status: UserStatus.ACTIVE,
        deletedAt: null,
      })
      .exec();

    if (otherActiveCount === 0) {
      throw new AppException(
        "AUTH_FORBIDDEN",
        undefined,
        "Cannot remove or disable the last active superadmin",
      );
    }
  }
}

function rethrowUserDuplicateKey(error: unknown): never {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === 11000
  ) {
    const keyPattern =
      "keyPattern" in error && typeof (error as { keyPattern: unknown }).keyPattern === "object"
        ? (error as { keyPattern: Record<string, unknown> }).keyPattern
        : null;
    if (keyPattern && "email" in keyPattern) {
      throw new AppException("USER_EMAIL_TAKEN");
    }
    if (keyPattern && "phone" in keyPattern) {
      throw new AppException("USER_PHONE_TAKEN");
    }
  }
  throw error;
}
