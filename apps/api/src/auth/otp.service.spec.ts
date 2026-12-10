import * as crypto from "node:crypto";
import { Types } from "mongoose";
import { AppException } from "../common/app-exception";
import {
  computeOtpHmac,
  constantTimeEqualHex,
  generateOtpCode,
  maskPhone,
  OtpService,
  utcDayStart,
} from "./otp.service";

jest.mock("node:crypto", () => {
  const actual = jest.requireActual<typeof import("node:crypto")>("node:crypto");
  return {
    ...actual,
    randomInt: jest.fn((min: number, max: number) => actual.randomInt(min, max)),
  };
});

describe("OTP helpers", () => {
  it("generates a 6-digit code using crypto.randomInt", () => {
    const spy = crypto.randomInt as jest.Mock;
    spy.mockClear();
    const code = generateOtpCode();
    expect(code).toMatch(/^\d{6}$/);
    expect(spy).toHaveBeenCalledWith(0, 1_000_000);
  });

  it("changes HMAC-SHA256 hash when phone or challenge id changes", () => {
    const secret = "test-otp-secret-at-least-32-chars-long";
    const base = computeOtpHmac(secret, "chal-1", "+9779800000001", "123456");
    const diffPhone = computeOtpHmac(secret, "chal-1", "+9779800000002", "123456");
    const diffChallenge = computeOtpHmac(secret, "chal-2", "+9779800000001", "123456");
    expect(base).toHaveLength(64);
    expect(base).not.toBe(diffPhone);
    expect(base).not.toBe(diffChallenge);
  });

  it("performs constant-time comparison for hex strings", () => {
    const a = "a".repeat(64);
    const b = "b".repeat(64);
    expect(constantTimeEqualHex(a, a)).toBe(true);
    expect(constantTimeEqualHex(a, b)).toBe(false);
    expect(constantTimeEqualHex("aa", "aaaa")).toBe(false);
    expect(constantTimeEqualHex("", "")).toBe(false);
    expect(constantTimeEqualHex("abc", "abc")).toBe(false);
    expect(constantTimeEqualHex("zzzz", "aaaa")).toBe(false);
  });

  it("masks phone numbers to the last 3 digits and computes UTC day start", () => {
    expect(maskPhone("+9779800000123")).toBe("***123");
    expect(maskPhone("123")).toBe("***");
    const d = new Date("2026-12-10T15:30:45.123Z");
    expect(utcDayStart(d).toISOString()).toBe("2026-12-10T00:00:00.000Z");
  });
});

describe("OtpService error branches", () => {
  const userId = new Types.ObjectId();
  const actor = { id: userId.toString(), shopId: null } as never;
  const otpModel = {
    findOne: jest.fn(),
    countDocuments: jest.fn(),
    updateMany: jest.fn(),
    create: jest.fn(),
    deleteOne: jest.fn(),
    findOneAndUpdate: jest.fn(),
    updateOne: jest.fn(),
  };
  const userModel = { findOne: jest.fn() };
  const settingsService = { get: jest.fn() };
  const auditService = { log: jest.fn() };
  const smsProvider = { send: jest.fn() };
  const configService = {
    get: jest.fn((key: string) => {
      const map: Record<string, unknown> = {
        OTP_SECRET: "unit-otp-secret-at-least-32-characters-long",
        OTP_TTL: "10m",
        OTP_MAX_ATTEMPTS: 5,
        OTP_RESEND_COOLDOWN: "60s",
        OTP_MAX_SENDS_PER_HOUR: 5,
        SMS_DAILY_LIMIT: 200,
      };
      return map[key];
    }),
  };

  const service = new OtpService(
    otpModel as never,
    userModel as never,
    settingsService as never,
    auditService as never,
    smsProvider as never,
    configService as never,
  );

  beforeEach(() => jest.clearAllMocks());

  it("deletes challenge and throws SMS_PROVIDER_UNAVAILABLE or SMS_SEND_FAILED when provider fails", async () => {
    settingsService.get.mockResolvedValue({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: true },
    });
    userModel.findOne.mockReturnValue({
      exec: async () => ({ _id: userId, phone: "+9779800000001", phoneVerifiedAt: null }),
    });
    otpModel.findOne.mockReturnValue({
      sort: () => ({ lean: () => ({ exec: async () => null }) }),
    });
    otpModel.countDocuments.mockReturnValue({ exec: async () => 0 });
    otpModel.updateMany.mockReturnValue({ exec: async () => ({}) });
    otpModel.create.mockResolvedValue({});
    otpModel.deleteOne.mockReturnValue({ exec: async () => ({}) });

    smsProvider.send.mockRejectedValueOnce(new AppException("SMS_PROVIDER_UNAVAILABLE"));
    await expect(service.sendPhoneVerification(actor, "req-1")).rejects.toMatchObject({
      errorCode: "SMS_PROVIDER_UNAVAILABLE",
    });
    expect(otpModel.deleteOne).toHaveBeenCalledTimes(1);

    smsProvider.send.mockRejectedValueOnce(new Error("network down"));
    await expect(service.sendPhoneVerification(actor, "req-2")).rejects.toMatchObject({
      errorCode: "SMS_SEND_FAILED",
    });
    expect(otpModel.deleteOne).toHaveBeenCalledTimes(2);
  });

  it("throws AUTH_UNAUTHENTICATED when user is missing on send or confirm", async () => {
    settingsService.get.mockResolvedValue({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: true },
    });
    userModel.findOne.mockReturnValue({ exec: async () => null });
    await expect(service.sendPhoneVerification(actor, "req-u1")).rejects.toMatchObject({
      errorCode: "AUTH_UNAUTHENTICATED",
    });
    await expect(service.confirmPhoneVerification("123456", actor, "req-u2")).rejects.toMatchObject(
      {
        errorCode: "AUTH_UNAUTHENTICATED",
      },
    );
  });

  it("handles missing OTP_SECRET on send and confirm", async () => {
    const noSecretConfig = {
      get: jest.fn((key: string) => {
        const map: Record<string, unknown> = {
          OTP_SECRET: undefined,
          OTP_TTL: "30s",
          OTP_MAX_ATTEMPTS: 5,
          OTP_RESEND_COOLDOWN: "60s",
          OTP_MAX_SENDS_PER_HOUR: 5,
          SMS_DAILY_LIMIT: 200,
        };
        return map[key];
      }),
    };
    const noSecretService = new OtpService(
      otpModel as never,
      userModel as never,
      settingsService as never,
      auditService as never,
      smsProvider as never,
      noSecretConfig as never,
    );
    settingsService.get.mockResolvedValue({
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: true },
    });
    userModel.findOne.mockReturnValue({
      exec: async () => ({ _id: userId, phone: "+9779800000001", phoneVerifiedAt: null }),
    });
    otpModel.findOne.mockReturnValue({
      sort: () => ({ lean: () => ({ exec: async () => null }) }),
    });
    otpModel.countDocuments.mockReturnValue({ exec: async () => 0 });

    await expect(noSecretService.sendPhoneVerification(actor, "req-ns1")).rejects.toMatchObject({
      errorCode: "SMS_PROVIDER_UNAVAILABLE",
    });
    await expect(
      noSecretService.confirmPhoneVerification("123456", actor, "req-ns2"),
    ).rejects.toMatchObject({
      errorCode: "AUTH_OTP_INVALID",
    });
  });
});
