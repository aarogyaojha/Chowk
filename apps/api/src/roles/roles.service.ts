import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import {
  isPermissionAllowedForScope,
  isValidPermission,
  RoleScope,
  SYSTEM_ROLE_SLUGS,
  WILDCARD_PERMISSION,
  type RoleDto,
} from "@chowk/shared";
import { AuditService } from "../audit/audit.service";
import type { AuthenticatedUser } from "../auth/auth.types";
import { AppException } from "../common/app-exception";
import { User, type UserDocument } from "../users/user.schema";
import type { CreateRoleDto, UpdateRoleDto } from "./dto/role.dto";
import { Role, type RoleDocument } from "./role.schema";

export function toRoleDto(doc: RoleDocument): RoleDto {
  return {
    id: doc._id.toString(),
    name: doc.name,
    slug: doc.slug,
    description: doc.description,
    scope: doc.scope,
    permissions: doc.permissions,
    isSystem: doc.isSystem,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

@Injectable()
export class RolesService {
  constructor(
    @InjectModel(Role.name) private readonly roleModel: Model<RoleDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly auditService: AuditService,
  ) {}

  async findAll(actor: AuthenticatedUser): Promise<RoleDto[]> {
    const filter = actor.shopId !== null ? { scope: RoleScope.SHOP } : {};
    const roles = await this.roleModel.find(filter).sort({ createdAt: 1 }).exec();
    return roles.map(toRoleDto);
  }

  async findOne(id: string, actor: AuthenticatedUser): Promise<RoleDto> {
    const role = await this.findByIdOrThrow(id);
    if (actor.shopId !== null && role.scope !== RoleScope.SHOP) {
      throw new AppException("AUTH_FORBIDDEN");
    }
    return toRoleDto(role);
  }

  async create(dto: CreateRoleDto, actor: AuthenticatedUser, requestId: string): Promise<RoleDto> {
    const permissions = dto.permissions ?? [];
    this.validateRolePermissions(permissions, dto.scope);
    this.assertActorHoldsPermissions(actor, permissions);

    const slug = dto.slug.trim().toLowerCase();
    const existing = await this.roleModel.findOne({ slug }).lean().exec();
    if (existing) {
      throw new AppException("ROLE_SLUG_TAKEN");
    }

    const created = await this.roleModel.create({
      name: dto.name.trim(),
      slug,
      description: dto.description?.trim() ?? "",
      scope: dto.scope,
      permissions,
      isSystem: false,
    });

    await this.auditService.log({
      actorId: actor.id,
      action: "ROLE_CREATE",
      targetType: "ROLE",
      targetId: created._id.toString(),
      shopId: actor.shopId,
      changes: { name: created.name, slug: created.slug, scope: created.scope, permissions },
      requestId,
    });

    return toRoleDto(created);
  }

  async update(
    id: string,
    dto: UpdateRoleDto,
    actor: AuthenticatedUser,
    requestId: string,
  ): Promise<RoleDto> {
    const role = await this.findByIdOrThrow(id);

    if (role.slug === SYSTEM_ROLE_SLUGS.SUPERADMIN) {
      throw new AppException("ROLE_SYSTEM_PROTECTED");
    }

    if (role.isSystem) {
      if (dto.name !== undefined || dto.slug !== undefined || dto.scope !== undefined) {
        throw new AppException("ROLE_SYSTEM_PROTECTED");
      }
    }

    const targetScope = dto.scope ?? role.scope;
    const targetPermissions = dto.permissions ?? role.permissions;
    this.validateRolePermissions(targetPermissions, targetScope);
    if (dto.permissions !== undefined) {
      const existingSet = new Set(role.permissions);
      const addedPermissions = dto.permissions.filter((perm) => !existingSet.has(perm));
      this.assertActorHoldsPermissions(actor, addedPermissions);
    }

    if (dto.slug !== undefined) {
      const normalizedSlug = dto.slug.trim().toLowerCase();
      if (normalizedSlug !== role.slug) {
        const duplicate = await this.roleModel
          .findOne({ slug: normalizedSlug, _id: { $ne: role._id } })
          .lean()
          .exec();
        if (duplicate) {
          throw new AppException("ROLE_SLUG_TAKEN");
        }
        role.slug = normalizedSlug;
      }
    }

    if (dto.name !== undefined) role.name = dto.name.trim();
    if (dto.description !== undefined) role.description = dto.description.trim();
    if (dto.scope !== undefined) role.scope = dto.scope;
    if (dto.permissions !== undefined) role.permissions = dto.permissions;

    await role.save();

    await this.auditService.log({
      actorId: actor.id,
      action: "ROLE_UPDATE",
      targetType: "ROLE",
      targetId: role._id.toString(),
      shopId: actor.shopId,
      changes: {
        ...(dto.name !== undefined ? { name: role.name } : {}),
        ...(dto.slug !== undefined ? { slug: role.slug } : {}),
        ...(dto.description !== undefined ? { description: role.description } : {}),
        ...(dto.scope !== undefined ? { scope: role.scope } : {}),
        ...(dto.permissions !== undefined ? { permissions: role.permissions } : {}),
      },
      requestId,
    });

    return toRoleDto(role);
  }

  async remove(
    id: string,
    actor: AuthenticatedUser,
    requestId: string,
  ): Promise<{ deleted: true }> {
    const role = await this.findByIdOrThrow(id);
    if (role.isSystem) {
      throw new AppException("ROLE_SYSTEM_PROTECTED");
    }

    const assignedCount = await this.userModel
      .countDocuments({ roleIds: role._id, deletedAt: null })
      .exec();
    if (assignedCount > 0) {
      throw new AppException("COMMON_CONFLICT", undefined, "Role is still assigned to users");
    }

    await this.roleModel.deleteOne({ _id: role._id }).exec();

    await this.auditService.log({
      actorId: actor.id,
      action: "ROLE_DELETE",
      targetType: "ROLE",
      targetId: role._id.toString(),
      shopId: actor.shopId,
      changes: { slug: role.slug },
      requestId,
    });

    return { deleted: true };
  }

  private async findByIdOrThrow(id: string): Promise<RoleDocument> {
    if (!Types.ObjectId.isValid(id)) {
      throw new AppException("ROLE_NOT_FOUND");
    }
    const role = await this.roleModel.findById(id).exec();
    if (!role) {
      throw new AppException("ROLE_NOT_FOUND");
    }
    return role;
  }

  private validateRolePermissions(permissions: string[], scope: RoleScope): void {
    for (const perm of permissions) {
      if (perm === WILDCARD_PERMISSION) {
        throw new AppException(
          "ROLE_SCOPE_INVALID",
          undefined,
          "Wildcard permission is allowed only on the superadmin role",
        );
      }
      if (!isValidPermission(perm)) {
        throw new AppException("PERMISSION_UNKNOWN");
      }
      if (!isPermissionAllowedForScope(perm, scope)) {
        throw new AppException("ROLE_SCOPE_INVALID");
      }
    }
  }

  private assertActorHoldsPermissions(
    actor: AuthenticatedUser,
    permissions: readonly string[],
  ): void {
    if (actor.effectivePermissions.includes(WILDCARD_PERMISSION)) {
      return;
    }
    const actorPerms = new Set(actor.effectivePermissions);
    for (const perm of permissions) {
      if (perm === WILDCARD_PERMISSION || !actorPerms.has(perm)) {
        throw new AppException("AUTH_FORBIDDEN");
      }
    }
  }
}
