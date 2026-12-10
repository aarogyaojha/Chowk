import { createHmac, randomInt, timingSafeEqual } from "node:crypto";
import { Inject, Injectable } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { InjectModel } from "@nestjs/mongoose";
import { Model, Types } from "mongoose";
import { AuditService } from "../audit/audit.service";
import { AppException } from "../common/app-exception";
import type { AppConfig } from "../config";
import { SettingsService } from "../settings/settings.service";
import { SMS_PROVIDER, type SmsProvider } from "../sms/sms-provider.interface";
import { User, type UserDocument } from "../users/user.schema";
import type { AuthenticatedUser } from "./auth.types";
import {
  OTP_PURPOSE_PHONE_VERIFY,
  OtpChallenge,
  type OtpChallengeDocument,
} from "./otp-challenge.schema";
import { parseTtlToMs } from "./refresh-token.service";

export function generateOtpCode(): string {
  return String(randomInt(0, 1_000_000)).padStart(6, "0");
}

export function computeOtpHmac(
  secret: string,
  challengeId: string,
  phone: string,
  code: string,
): string {
  return createHmac("sha256", secret).update(`${challengeId}:${phone}:${code}`).digest("hex");
}

export function constantTimeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length || a.length === 0 || a.length % 2 !== 0) {
    return false;
  }
  const bufA = Buffer.from(a, "hex");
  const bufB = Buffer.from(b, "hex");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return timingSafeEqual(bufA, bufB);
}

export function maskPhone(phone: string): string {
  if (phone.length <= 3) {
    return "***";
  }
  return `***${phone.slice(-3)}`;
}

export function utcDayStart(now: Date): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

@Injectable()
export class OtpService {
  private readonly otpSecret: string | undefined;
  private readonly ttlMs: number;
  private readonly maxAttempts: number;
  private readonly cooldownMs: number;
  private readonly maxSendsPerHour: number;
  private readonly dailyLimit: number;

  constructor(
    @InjectModel(OtpChallenge.name) private readonly otpModel: Model<OtpChallengeDocument>,
    @InjectModel(User.name) private readonly userModel: Model<UserDocument>,
    private readonly settingsService: SettingsService,
    private readonly auditService: AuditService,
    @Inject(SMS_PROVIDER) private readonly smsProvider: SmsProvider,
    configService: ConfigService<AppConfig, true>,
  ) {
    this.otpSecret = configService.get("OTP_SECRET");
    this.ttlMs = parseTtlToMs(configService.get("OTP_TTL"));
    this.maxAttempts = configService.get("OTP_MAX_ATTEMPTS");
    this.cooldownMs = parseTtlToMs(configService.get("OTP_RESEND_COOLDOWN"));
    this.maxSendsPerHour = configService.get("OTP_MAX_SENDS_PER_HOUR");
    this.dailyLimit = configService.get("SMS_DAILY_LIMIT");
  }

  async sendPhoneVerification(
    actor: AuthenticatedUser,
    requestId: string,
  ): Promise<{ sent: true; resendAvailableAt: string; expiresAt: string }> {
    const settings = await this.settingsService.get();
    if (!settings.phone.enabled) {
      throw new AppException("PHONE_DISABLED");
    }
    if (!settings.sms.enabled) {
      throw new AppException("SMS_DISABLED");
    }

    const user = await this.userModel.findOne({ _id: actor.id, deletedAt: null }).exec();
    if (!user) {
      throw new AppException("AUTH_UNAUTHENTICATED");
    }
    if (!user.phone) {
      throw new AppException("PHONE_NOT_SET");
    }
    if (user.phoneVerifiedAt !== null) {
      throw new AppException("PHONE_ALREADY_VERIFIED");
    }

    const now = new Date();
    const latest = await this.otpModel
      .findOne({ userId: user._id, purpose: OTP_PURPOSE_PHONE_VERIFY })
      .sort({ createdAt: -1 })
      .lean()
      .exec();
    if (latest && now.getTime() - new Date(latest.createdAt).getTime() < this.cooldownMs) {
      throw new AppException("COMMON_RATE_LIMITED");
    }

    const oneHourAgo = new Date(now.getTime() - 3_600_000);
    const hourlyCount = await this.otpModel
      .countDocuments({
        userId: user._id,
        purpose: OTP_PURPOSE_PHONE_VERIFY,
        createdAt: { $gte: oneHourAgo },
      })
      .exec();
    if (hourlyCount >= this.maxSendsPerHour) {
      throw new AppException("COMMON_RATE_LIMITED");
    }

    const dailyCount = await this.otpModel
      .countDocuments({ createdAt: { $gte: utcDayStart(now) } })
      .exec();
    if (dailyCount >= this.dailyLimit) {
      throw new AppException("COMMON_RATE_LIMITED");
    }

    if (!this.otpSecret) {
      throw new AppException("SMS_PROVIDER_UNAVAILABLE");
    }

    const challengeId = new Types.ObjectId();
    const code = generateOtpCode();
    const codeHash = computeOtpHmac(this.otpSecret, challengeId.toString(), user.phone, code);
    const expiresAt = new Date(now.getTime() + this.ttlMs);
    const resendAvailableAt = new Date(now.getTime() + this.cooldownMs);

    await this.otpModel
      .updateMany(
        { userId: user._id, purpose: OTP_PURPOSE_PHONE_VERIFY, consumedAt: null },
        { $set: { consumedAt: now } },
      )
      .exec();

    await this.otpModel.create({
      _id: challengeId,
      userId: user._id,
      purpose: OTP_PURPOSE_PHONE_VERIFY,
      phone: user.phone,
      codeHash,
      attempts: 0,
      expiresAt,
      consumedAt: null,
    });

    try {
      const minutes = Math.max(1, Math.round(this.ttlMs / 60_000));
      await this.smsProvider.send({
        to: user.phone,
        message: `Your Chowk verification code is ${code}. It expires in ${minutes} minutes.`,
      });
    } catch (error) {
      await this.otpModel.deleteOne({ _id: challengeId }).exec();
      if (error instanceof AppException && error.errorCode === "SMS_PROVIDER_UNAVAILABLE") {
        throw error;
      }
      throw new AppException("SMS_SEND_FAILED");
    }

    await this.auditService.log({
      actorId: actor.id,
      action: "PHONE_VERIFICATION_SENT",
      targetType: "USER",
      targetId: actor.id,
      shopId: actor.shopId,
      changes: {
        phoneMasked: maskPhone(user.phone),
        challengeId: challengeId.toString(),
      },
      requestId,
    });

    return {
      sent: true,
      resendAvailableAt: resendAvailableAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
    };
  }

  async confirmPhoneVerification(
    code: string,
    actor: AuthenticatedUser,
    requestId: string,
  ): Promise<{ phoneVerified: true; phoneVerifiedAt: string }> {
    const user = await this.userModel.findOne({ _id: actor.id, deletedAt: null }).exec();
    if (!user) {
      throw new AppException("AUTH_UNAUTHENTICATED");
    }
    if (!user.phone || !this.otpSecret) {
      throw new AppException("AUTH_OTP_INVALID");
    }

    const now = new Date();
    const challenge = await this.otpModel
      .findOneAndUpdate(
        {
          userId: user._id,
          purpose: OTP_PURPOSE_PHONE_VERIFY,
          phone: user.phone,
          consumedAt: null,
          expiresAt: { $gt: now },
          attempts: { $lt: this.maxAttempts },
        },
        { $inc: { attempts: 1 } },
        { sort: { createdAt: -1 }, returnDocument: "after" },
      )
      .exec();

    if (!challenge) {
      throw new AppException("AUTH_OTP_INVALID");
    }

    const expectedHash = computeOtpHmac(
      this.otpSecret,
      challenge._id.toString(),
      challenge.phone,
      code,
    );
    const matched = constantTimeEqualHex(expectedHash, challenge.codeHash);

    if (!matched) {
      if (challenge.attempts >= this.maxAttempts) {
        await this.otpModel
          .updateOne({ _id: challenge._id, consumedAt: null }, { $set: { consumedAt: now } })
          .exec();
        await this.auditService.log({
          actorId: actor.id,
          action: "PHONE_VERIFICATION_FAILED_LOCKED",
          targetType: "USER",
          targetId: actor.id,
          shopId: actor.shopId,
          changes: {
            phoneMasked: maskPhone(challenge.phone),
            challengeId: challenge._id.toString(),
          },
          requestId,
        });
      }
      throw new AppException("AUTH_OTP_INVALID");
    }

    await this.otpModel
      .updateMany(
        { userId: user._id, purpose: OTP_PURPOSE_PHONE_VERIFY, consumedAt: null },
        { $set: { consumedAt: now } },
      )
      .exec();

    user.phoneVerifiedAt = now;
    await user.save();

    await this.auditService.log({
      actorId: actor.id,
      action: "PHONE_VERIFIED",
      targetType: "USER",
      targetId: actor.id,
      shopId: actor.shopId,
      changes: {
        phoneMasked: maskPhone(challenge.phone),
        challengeId: challenge._id.toString(),
      },
      requestId,
    });

    return {
      phoneVerified: true,
      phoneVerifiedAt: now.toISOString(),
    };
  }
}
