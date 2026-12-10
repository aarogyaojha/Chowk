import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import * as argon2 from "argon2";
import { Model } from "mongoose";
import { normalizePhone, UserStatus } from "@chowk/shared";
import { AuditService } from "../audit/audit.service";
import { AppException } from "../common/app-exception";
import { SettingsService } from "../settings/settings.service";
import { User, type UserDocument } from "../users/user.schema";
import type { RegisterDto } from "./dto/auth.dto";

export const REGISTRATION_MESSAGE =
  "Registration received. An administrator will review your account.";

export function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: number }).code === 11000
  );
}

@Injectable()
export class RegistrationService {
  constructor(
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly settingsService: SettingsService,
    private readonly auditService: AuditService,
  ) {}

  async register(dto: RegisterDto, requestId: string): Promise<{ message: string }> {
    const settings = await this.settingsService.get();
    if (!settings.selfRegistration.enabled) throw new AppException("AUTH_REGISTRATION_DISABLED");
    if (dto.phone && !settings.phone.enabled) throw new AppException("PHONE_DISABLED");
    const email = dto.email.trim().toLowerCase();
    const normalizedPhone = dto.phone ? normalizePhone(dto.phone) : undefined;
    if (dto.phone && !normalizedPhone)
      throw new AppException("COMMON_VALIDATION_FAILED", [
        { field: "phone", message: "Invalid phone number" },
      ]);

    const passwordHash = await argon2.hash(dto.password, { type: argon2.argon2id });
    const duplicate = await this.userModel
      .findOne({
        deletedAt: null,
        $or: [{ email }, ...(normalizedPhone ? [{ phone: normalizedPhone }] : [])],
      })
      .lean()
      .exec();
    if (duplicate) {
      await this.auditService.log({
        actorId: null,
        action: "REGISTER_DUPLICATE_IGNORED",
        targetType: "USER",
        targetId: duplicate._id.toString(),
        shopId: null,
        changes: { email, phoneProvided: Boolean(normalizedPhone) },
        requestId,
      });
      return { message: REGISTRATION_MESSAGE };
    }
    try {
      await this.userModel.create({
        email,
        ...(normalizedPhone ? { phone: normalizedPhone } : {}),
        passwordHash,
        name: dto.name.trim(),
        status: UserStatus.PENDING,
        shopId: null,
        roleIds: [],
        grantedPermissions: [],
        deniedPermissions: [],
        registeredVia: "SELF",
        ...(dto.note !== undefined ? { registrationNote: dto.note } : {}),
      });
    } catch (error) {
      if (!isDuplicateKeyError(error)) throw error;
      const conflict = await this.userModel
        .findOne({
          deletedAt: null,
          $or: [{ email }, ...(normalizedPhone ? [{ phone: normalizedPhone }] : [])],
        })
        .lean()
        .exec();
      if (conflict)
        await this.auditService.log({
          actorId: null,
          action: "REGISTER_DUPLICATE_IGNORED",
          targetType: "USER",
          targetId: conflict._id.toString(),
          shopId: null,
          changes: { email, phoneProvided: Boolean(normalizedPhone) },
          requestId,
        });
    }
    return { message: REGISTRATION_MESSAGE };
  }
}
