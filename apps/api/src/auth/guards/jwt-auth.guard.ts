import { CanActivate, ExecutionContext, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { Reflector } from "@nestjs/core";
import { InjectModel } from "@nestjs/mongoose";
import type { Request } from "express";
import * as jwt from "jsonwebtoken";
import { Model, Types } from "mongoose";
import { JWT_ALGORITHM, JWT_AUDIENCE, JWT_ISSUER, UserStatus } from "@chowk/shared";
import { AppException } from "../../common/app-exception";
import { computeEffectivePermissions } from "../../permissions/effective-permissions";
import { Role, type RoleDocument } from "../../roles/role.schema";
import { User, type UserDocument } from "../../users/user.schema";
import type { AuthenticatedUser, JwtAccessPayload } from "../auth.types";
import { IS_PUBLIC_KEY } from "../decorators/public.decorator";

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly configService: ConfigService,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Role.name) private readonly roleModel: Model<RoleDocument>,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request & { user?: AuthenticatedUser }>();
    const token = extractBearerToken(request);
    if (!token) {
      throw new AppException("AUTH_UNAUTHENTICATED");
    }

    let payload: JwtAccessPayload;
    try {
      payload = jwt.verify(token, this.configService.getOrThrow<string>("JWT_ACCESS_SECRET"), {
        algorithms: [JWT_ALGORITHM],
        issuer: JWT_ISSUER,
        audience: JWT_AUDIENCE,
      }) as JwtAccessPayload;
    } catch (error) {
      if (error instanceof jwt.TokenExpiredError) {
        throw new AppException("AUTH_TOKEN_EXPIRED");
      }
      throw new AppException("AUTH_UNAUTHENTICATED");
    }

    if (!payload.sub || !Types.ObjectId.isValid(payload.sub)) {
      throw new AppException("AUTH_UNAUTHENTICATED");
    }

    const user = await this.userModel.findOne({ _id: payload.sub, deletedAt: null }).exec();
    if (!user) {
      throw new AppException("AUTH_UNAUTHENTICATED");
    }

    if (user.status === UserStatus.DISABLED) {
      throw new AppException("AUTH_ACCOUNT_DISABLED");
    }
    if (user.status === UserStatus.PENDING) {
      throw new AppException("AUTH_ACCOUNT_PENDING");
    }

    const roles = user.roleIds.length
      ? await this.roleModel.find({ _id: { $in: user.roleIds } }).exec()
      : [];

    const effectivePermissions = computeEffectivePermissions({
      rolePermissions: roles.map((role) => role.permissions),
      grantedPermissions: user.grantedPermissions,
      deniedPermissions: user.deniedPermissions,
    });

    request.user = {
      id: user._id.toString(),
      email: user.email,
      phone: user.phone ?? null,
      name: user.name,
      status: user.status,
      shopId: user.shopId ? user.shopId.toString() : null,
      roleIds: user.roleIds.map((id) => id.toString()),
      roleSlugs: roles.map((role) => role.slug),
      grantedPermissions: user.grantedPermissions,
      deniedPermissions: user.deniedPermissions,
      effectivePermissions,
      phoneVerifiedAt: user.phoneVerifiedAt ?? null,
      lastLoginAt: user.lastLoginAt,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
      jti: payload.jti,
    };

    return true;
  }
}

function extractBearerToken(request: Request): string | null {
  const authHeader = request.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return null;
  }
  const token = authHeader.slice(7).trim();
  return token.length > 0 ? token : null;
}
