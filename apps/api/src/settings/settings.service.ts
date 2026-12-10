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
    selfRegistration: patch.selfRegistration ?? current.selfRegistration,
    phone: patch.phone ?? current.phone,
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
      selfRegistration: current?.selfRegistration ?? DEFAULT_PLATFORM_SETTINGS.selfRegistration,
      phone: current?.phone ?? DEFAULT_PLATFORM_SETTINGS.phone,
    };
  }
  async getPublic() {
    const settings = await this.get();
    return {
      selfRegistrationEnabled: settings.selfRegistration.enabled,
      phoneEnabled: settings.phone.enabled,
    };
  }
  async patch(
    dto: PatchPlatformSettingsDto,
    actor: AuthenticatedUser,
    requestId: string,
  ): Promise<PlatformSettings> {
    const before = await this.get();
    const after = mergePlatformSettings(before, dto);
    if (!validatePlatformSettings(after).valid) throw new AppException("COMMON_VALIDATION_FAILED");
    const setFields: Record<string, unknown> = { updatedBy: new Types.ObjectId(actor.id) };
    if (dto.selfRegistration?.enabled !== undefined) {
      setFields["selfRegistration.enabled"] = dto.selfRegistration.enabled;
    }
    if (dto.phone?.enabled !== undefined) {
      setFields["phone.enabled"] = dto.phone.enabled;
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
