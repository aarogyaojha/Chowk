import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import {
  DEFAULT_PLATFORM_SETTINGS,
  validatePlatformSettings,
  type PlatformSettings,
} from "@chowk/shared";
import { Model, Types } from "mongoose";
import { AuditService } from "../audit/audit.service";
import { AppException } from "../common/app-exception";
import type { AuthenticatedUser } from "../auth/auth.types";
import { PlatformSetting, type PlatformSettingDocument } from "./platform-setting.schema";
import type { PatchPlatformSettingsDto } from "./settings.dto";

export function mergePlatformSettings(
  current: PlatformSettings,
  patch: PatchPlatformSettingsDto,
): PlatformSettings {
  return {
    selfRegistration: patch.selfRegistration
      ? { enabled: patch.selfRegistration.enabled ?? current.selfRegistration.enabled }
      : current.selfRegistration,
    phone: patch.phone
      ? {
          enabled: patch.phone.enabled ?? current.phone.enabled,
          verificationRequired:
            patch.phone.verificationRequired ?? current.phone.verificationRequired,
        }
      : current.phone,
    sms: patch.sms ? { enabled: patch.sms.enabled ?? current.sms.enabled } : current.sms,
  };
}

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(PlatformSetting.name) private readonly model: Model<PlatformSettingDocument>,
    private readonly audit: AuditService,
  ) {}

  async get(): Promise<PlatformSettings> {
    const current = await this.model.findById("platform").lean().exec();
    return {
      selfRegistration: {
        enabled:
          current?.selfRegistration?.enabled ?? DEFAULT_PLATFORM_SETTINGS.selfRegistration.enabled,
      },
      phone: {
        enabled: current?.phone?.enabled ?? DEFAULT_PLATFORM_SETTINGS.phone.enabled,
        verificationRequired:
          current?.phone?.verificationRequired ??
          DEFAULT_PLATFORM_SETTINGS.phone.verificationRequired,
      },
      sms: {
        enabled: current?.sms?.enabled ?? DEFAULT_PLATFORM_SETTINGS.sms.enabled,
      },
    };
  }

  async getPublic() {
    const settings = await this.get();
    return {
      selfRegistrationEnabled: settings.selfRegistration.enabled,
      phoneEnabled: settings.phone.enabled,
      smsEnabled: settings.sms.enabled,
      phoneVerificationRequired: settings.phone.verificationRequired,
    };
  }

  async patch(
    dto: PatchPlatformSettingsDto,
    actor: AuthenticatedUser,
    requestId: string,
  ): Promise<PlatformSettings> {
    const before = await this.get();
    const after = mergePlatformSettings(before, dto);
    const validation = validatePlatformSettings(after);
    if (!validation.valid) {
      throw new AppException("COMMON_VALIDATION_FAILED", validation.details);
    }

    const setFields: Record<string, unknown> = { updatedBy: new Types.ObjectId(actor.id) };
    if (dto.selfRegistration?.enabled !== undefined) {
      setFields["selfRegistration.enabled"] = dto.selfRegistration.enabled;
    }
    if (dto.phone?.enabled !== undefined) {
      setFields["phone.enabled"] = dto.phone.enabled;
    }
    if (dto.phone?.verificationRequired !== undefined) {
      setFields["phone.verificationRequired"] = dto.phone.verificationRequired;
    }
    if (dto.sms?.enabled !== undefined) {
      setFields["sms.enabled"] = dto.sms.enabled;
    }

    await this.model.updateOne({ _id: "platform" }, { $set: setFields }, { upsert: true }).exec();
    await this.audit.log({
      actorId: actor.id,
      action: "PLATFORM_SETTINGS_UPDATE",
      targetType: "PLATFORM_SETTINGS",
      targetId: "platform",
      shopId: null,
      changes: { before, after },
      requestId,
    });
    return after;
  }
}
