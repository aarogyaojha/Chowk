import { randomUUID } from "node:crypto";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectModel } from "@nestjs/mongoose";
import * as argon2 from "argon2";
import * as jwt from "jsonwebtoken";
import { Model, Types } from "mongoose";
import {
  JWT_ALGORITHM,
  JWT_AUDIENCE,
  JWT_ISSUER,
  normalizePhone,
  UserStatus,
  type AuthLoginDto,
  type AuthMeDto,
  type AuthRefreshDto,
  type UserDto,
} from "@chowk/shared";
import { AppException } from "../common/app-exception";
import { computeEffectivePermissions } from "../permissions/effective-permissions";
import { Role, type RoleDocument } from "../roles/role.schema";
import { User, type UserDocument } from "../users/user.schema";
import { SettingsService } from "../settings/settings.service";
import type { RegisterDto } from "./dto/auth.dto";
import { RegistrationService } from "./registration.service";
import type { AuthenticatedUser, JwtAccessPayload } from "./auth.types";
import { parseTtlToMs, RefreshTokenService } from "./refresh-token.service";

const DUMMY_ARGON2_HASH =
  "$argon2id$v=19$m=65536,t=3,p=4$c29tZXNhbHRzb21lc2FsdA$RdescudvJCsgt3ub+b+dWRWJTmaaJObG";

export function shouldLookupPhoneLogin(
  phoneEnabled: boolean,
  normalizedPhone: string | null,
): boolean {
  return phoneEnabled && normalizedPhone !== null;
}

export function canCompletePhoneLogin(params: {
  phoneEnabled: boolean;
  verificationRequired: boolean;
  phoneVerifiedAt: Date | null;
}): boolean {
  if (!params.phoneEnabled) {
    return false;
  }
  if (params.verificationRequired && params.phoneVerifiedAt === null) {
    return false;
  }
  return true;
}

export function toUserDto(doc: UserDocument): UserDto {
  return {
    id: doc._id.toString(),
    email: doc.email,
    phone: doc.phone ?? null,
    name: doc.name,
    status: doc.status,
    shopId: doc.shopId ? doc.shopId.toString() : null,
    roleIds: doc.roleIds.map((id) => id.toString()),
    grantedPermissions: doc.grantedPermissions,
    deniedPermissions: doc.deniedPermissions,
    lastLoginAt: doc.lastLoginAt ? doc.lastLoginAt.toISOString() : null,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

@Injectable()
export class AuthService {
  private readonly accessSecret: string;
  private readonly accessTtl: string;

  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    @InjectModel(Role.name) private readonly roleModel: Model<RoleDocument>,
    private readonly configService: ConfigService,
    private readonly refreshTokenService: RefreshTokenService,
    private readonly settingsService: SettingsService,
    private readonly registrationService: RegistrationService,
  ) {
    this.accessSecret = this.configService.getOrThrow<string>("JWT_ACCESS_SECRET");
    this.accessTtl = this.configService.get<string>("ACCESS_TOKEN_TTL") ?? "15m";
  }

  async login(
    identifier: string,
    password: string,
  ): Promise<{ result: AuthLoginDto; refreshToken: string }> {
    const user = await this.findUserByIdentifier(identifier);
    if (!user) {
      await argon2.verify(DUMMY_ARGON2_HASH, password).catch(() => false);
      throw new AppException("AUTH_INVALID_CREDENTIALS");
    }

    const passwordValid = await argon2.verify(user.passwordHash, password).catch(() => false);
    if (!passwordValid) {
      throw new AppException("AUTH_INVALID_CREDENTIALS");
    }

    this.assertActiveStatus(user.status);

    user.lastLoginAt = new Date();
    await user.save();

    const effectivePermissions = await this.loadEffectivePermissions(user);
    const accessToken = await this.signAccessToken(user);
    const { rawToken: refreshToken } = await this.refreshTokenService.issueToken(user._id);

    return {
      result: {
        accessToken,
        user: toUserDto(user),
        effectivePermissions,
      },
      refreshToken,
    };
  }

  async register(dto: RegisterDto, requestId: string): Promise<{ message: string }> {
    return this.registrationService.register(dto, requestId);
  }

  async refresh(
    rawToken: string | undefined,
  ): Promise<{ result: AuthRefreshDto; refreshToken: string }> {
    if (!rawToken) {
      throw new AppException("AUTH_REFRESH_INVALID");
    }

    const { rawToken: nextRefreshToken, userId } =
      await this.refreshTokenService.rotateToken(rawToken);

    const user = await this.userModel.findOne({ _id: userId, deletedAt: null }).exec();
    if (!user) {
      throw new AppException("AUTH_REFRESH_INVALID");
    }

    this.assertActiveStatus(user.status);

    const accessToken = await this.signAccessToken(user);
    return {
      result: { accessToken },
      refreshToken: nextRefreshToken,
    };
  }

  async logout(rawToken: string | undefined): Promise<void> {
    if (rawToken) {
      await this.refreshTokenService.revokeByRawToken(rawToken);
    }
  }

  me(actor: AuthenticatedUser): AuthMeDto {
    return {
      user: {
        id: actor.id,
        email: actor.email,
        phone: actor.phone,
        name: actor.name,
        status: actor.status,
        shopId: actor.shopId,
        roleIds: actor.roleIds,
        grantedPermissions: actor.grantedPermissions,
        deniedPermissions: actor.deniedPermissions,
        lastLoginAt: actor.lastLoginAt ? actor.lastLoginAt.toISOString() : null,
        createdAt: actor.createdAt.toISOString(),
        updatedAt: actor.updatedAt.toISOString(),
      },
      effectivePermissions: actor.effectivePermissions,
      phoneVerified: Boolean(actor.phoneVerifiedAt),
    };
  }

  private async findUserByIdentifier(identifier: string): Promise<UserDocument | null> {
    const trimmed = identifier.trim();
    if (trimmed.includes("@")) {
      return this.userModel.findOne({ email: trimmed.toLowerCase(), deletedAt: null }).exec();
    }
    const normalizedPhone = normalizePhone(trimmed);
    const settings = await this.settingsService.get();
    if (!shouldLookupPhoneLogin(settings.phone.enabled, normalizedPhone)) {
      return null;
    }
    const user = await this.userModel.findOne({ phone: normalizedPhone, deletedAt: null }).exec();
    if (
      !user ||
      !canCompletePhoneLogin({
        phoneEnabled: settings.phone.enabled,
        verificationRequired: settings.phone.verificationRequired,
        phoneVerifiedAt: user.phoneVerifiedAt,
      })
    ) {
      return null;
    }
    return user;
  }

  private assertActiveStatus(status: UserStatus): void {
    if (status === UserStatus.DISABLED) {
      throw new AppException("AUTH_ACCOUNT_DISABLED");
    }
    if (status === UserStatus.PENDING) {
      throw new AppException("AUTH_ACCOUNT_PENDING");
    }
  }

  private async loadEffectivePermissions(user: UserDocument): Promise<string[]> {
    const roles = user.roleIds.length
      ? await this.roleModel.find({ _id: { $in: user.roleIds } }).exec()
      : [];
    return computeEffectivePermissions({
      rolePermissions: roles.map((role) => role.permissions),
      grantedPermissions: user.grantedPermissions,
      deniedPermissions: user.deniedPermissions,
    });
  }

  private signAccessToken(user: { _id: Types.ObjectId; shopId: Types.ObjectId | null }): string {
    const payload: JwtAccessPayload = {
      sub: user._id.toString(),
      shopId: user.shopId ? user.shopId.toString() : null,
      jti: randomUUID(),
    };
    return jwt.sign(payload, this.accessSecret, {
      algorithm: JWT_ALGORITHM,
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE,
      expiresIn: Math.floor(parseTtlToMs(this.accessTtl) / 1000),
    });
  }
}
