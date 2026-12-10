import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { AuditLog, type AuditLogDocument } from "./audit-log.schema";

export interface AuditLogInput {
  actorId: string | null;
  action: string;
  targetType: "USER" | "ROLE" | "SHOP" | "PLATFORM_SETTINGS";
  targetId: string;
  shopId: string | null;
  changes: Record<string, unknown>;
  requestId: string;
}

@Injectable()
export class AuditService {
  constructor(@InjectModel(AuditLog.name) private readonly auditModel: Model<AuditLogDocument>) {}

  async log(input: AuditLogInput): Promise<void> {
    await this.auditModel.create({
      actorId: input.actorId ? new Types.ObjectId(input.actorId) : null,
      action: input.action,
      targetType: input.targetType,
      targetId:
        input.targetType === "PLATFORM_SETTINGS"
          ? input.targetId
          : new Types.ObjectId(input.targetId),
      shopId: input.shopId ? new Types.ObjectId(input.shopId) : null,
      changes: input.changes,
      requestId: input.requestId,
    });
  }
}
