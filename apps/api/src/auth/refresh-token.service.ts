import { createHash, randomBytes, randomUUID } from "node:crypto";
import { Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { AppException } from "../common/app-exception";
import { RefreshToken, type RefreshTokenDocument } from "./refresh-token.schema";

export function parseTtlToMs(ttl: string): number {
  const match = /^(\d+)(ms|s|m|h|d)?$/i.exec(ttl.trim());
  if (!match) {
    throw new Error(`Invalid TTL format: ${ttl}`);
  }
  const value = Number(match[1]);
  const unit = (match[2] ?? "s").toLowerCase();
  const multipliers: Record<string, number> = {
    ms: 1,
    s: 1000,
    m: 60_000,
    h: 3_600_000,
    d: 86_400_000,
  };
  return value * (multipliers[unit] ?? 1000);
}

export function hashRefreshToken(rawToken: string): string {
  return createHash("sha256").update(rawToken).digest("hex");
}

@Injectable()
export class RefreshTokenService {
  readonly ttlMs: number;

  constructor(
    @InjectModel(RefreshToken.name)
    private readonly refreshTokenModel: Model<RefreshTokenDocument>,
    configService: ConfigService,
  ) {
    this.ttlMs = parseTtlToMs(configService.get<string>("REFRESH_TOKEN_TTL") ?? "7d");
  }

  async issueToken(
    userId: Types.ObjectId,
    familyId?: string,
  ): Promise<{ rawToken: string; doc: RefreshTokenDocument }> {
    const rawToken = randomBytes(48).toString("base64url");
    const tokenHash = hashRefreshToken(rawToken);
    const expiresAt = new Date(Date.now() + this.ttlMs);
    const doc = await this.refreshTokenModel.create({
      userId,
      tokenHash,
      familyId: familyId ?? randomUUID(),
      expiresAt,
      revokedAt: null,
      replacedBy: null,
    });
    return { rawToken, doc };
  }

  async rotateToken(rawToken: string): Promise<{ rawToken: string; userId: Types.ObjectId }> {
    const tokenHash = hashRefreshToken(rawToken);
    const existing = await this.refreshTokenModel.findOne({ tokenHash }).exec();
    if (!existing) {
      throw new AppException("AUTH_REFRESH_INVALID");
    }

    if (existing.revokedAt !== null) {
      await this.revokeFamily(existing.familyId);
      throw new AppException("AUTH_REFRESH_INVALID");
    }

    if (existing.expiresAt.getTime() <= Date.now()) {
      throw new AppException("AUTH_REFRESH_INVALID");
    }

    const { rawToken: nextRawToken, doc: nextDoc } = await this.issueToken(
      existing.userId,
      existing.familyId,
    );

    const updateResult = await this.refreshTokenModel
      .updateOne(
        { _id: existing._id, revokedAt: null },
        { $set: { revokedAt: new Date(), replacedBy: nextDoc._id } },
      )
      .exec();

    if (updateResult.modifiedCount === 0) {
      await this.revokeFamily(existing.familyId);
      throw new AppException("AUTH_REFRESH_INVALID");
    }

    return { rawToken: nextRawToken, userId: existing.userId };
  }

  async revokeByRawToken(rawToken: string): Promise<void> {
    const tokenHash = hashRefreshToken(rawToken);
    await this.refreshTokenModel
      .updateOne({ tokenHash, revokedAt: null }, { $set: { revokedAt: new Date() } })
      .exec();
  }

  async revokeFamily(familyId: string): Promise<void> {
    await this.refreshTokenModel
      .updateMany({ familyId, revokedAt: null }, { $set: { revokedAt: new Date() } })
      .exec();
  }

  async revokeAllForUser(userId: Types.ObjectId): Promise<void> {
    await this.refreshTokenModel
      .updateMany({ userId, revokedAt: null }, { $set: { revokedAt: new Date() } })
      .exec();
  }
}
