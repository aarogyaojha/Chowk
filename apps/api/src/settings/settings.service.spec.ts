import { DEFAULT_PLATFORM_SETTINGS, validatePlatformSettings } from "@chowk/shared";
import { mergePlatformSettings, SettingsService } from "./settings.service";

describe("mergePlatformSettings", () => {
  it("preserves omitted switches and replaces provided values", () => {
    expect(
      mergePlatformSettings(DEFAULT_PLATFORM_SETTINGS, { selfRegistration: { enabled: true } }),
    ).toEqual({
      selfRegistration: { enabled: true },
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: false },
    });
  });

  it("keeps defaults for an empty patch", () => {
    expect(mergePlatformSettings(DEFAULT_PLATFORM_SETTINGS, {})).toEqual(DEFAULT_PLATFORM_SETTINGS);
  });
});

describe("validatePlatformSettings cross-field rules", () => {
  it("rejects sms.enabled when phone.enabled is false", () => {
    expect(
      validatePlatformSettings({
        selfRegistration: { enabled: false },
        phone: { enabled: false, verificationRequired: false },
        sms: { enabled: true },
      }),
    ).toEqual({
      valid: false,
      reason: "SMS_REQUIRES_PHONE",
      details: expect.arrayContaining([
        expect.objectContaining({ field: "sms.enabled" }),
        expect.objectContaining({ field: "phone.enabled" }),
      ]),
    });
  });

  it("rejects phone.verificationRequired when sms.enabled or phone.enabled is false", () => {
    expect(
      validatePlatformSettings({
        selfRegistration: { enabled: false },
        phone: { enabled: true, verificationRequired: true },
        sms: { enabled: false },
      }),
    ).toEqual({
      valid: false,
      reason: "VERIFICATION_REQUIRES_PHONE_AND_SMS",
      details: expect.arrayContaining([
        expect.objectContaining({ field: "phone.verificationRequired" }),
        expect.objectContaining({ field: "sms.enabled" }),
      ]),
    });
  });
});

describe("SettingsService", () => {
  const audit = { log: jest.fn() };
  const model = { findById: jest.fn(), updateOne: jest.fn() };
  const service = new SettingsService(model as never, audit as never);

  beforeEach(() => jest.clearAllMocks());

  it("reads defaults when the singleton is missing and exposes only public flags", async () => {
    model.findById.mockReturnValue({ lean: () => ({ exec: async () => null }) });
    await expect(service.get()).resolves.toEqual(DEFAULT_PLATFORM_SETTINGS);
    await expect(service.getPublic()).resolves.toEqual({
      selfRegistrationEnabled: false,
      phoneEnabled: true,
      smsEnabled: false,
      phoneVerificationRequired: false,
    });
  });

  it("falls back to defaults for missing keys on existing settings documents", async () => {
    const legacy = { selfRegistration: { enabled: true }, phone: { enabled: false } };
    model.findById.mockReturnValue({ lean: () => ({ exec: async () => legacy }) });
    await expect(service.get()).resolves.toEqual({
      selfRegistration: { enabled: true },
      phone: { enabled: false, verificationRequired: false },
      sms: { enabled: false },
    });
  });

  it("persists dotted keys and audits before and after", async () => {
    const before = {
      selfRegistration: { enabled: false },
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: false },
    };
    model.findById.mockReturnValue({ lean: () => ({ exec: async () => before }) });
    model.updateOne.mockReturnValue({ exec: async () => ({ modifiedCount: 1 }) });
    const actor = { id: "65f1a2b3c4d5e6f7a8b9c0d0" } as never;
    await expect(
      service.patch({ selfRegistration: { enabled: true } }, actor, "req"),
    ).resolves.toEqual({
      selfRegistration: { enabled: true },
      phone: { enabled: true, verificationRequired: false },
      sms: { enabled: false },
    });
    expect(model.updateOne).toHaveBeenCalledWith(
      { _id: "platform" },
      { $set: expect.objectContaining({ "selfRegistration.enabled": true }) },
      { upsert: true },
    );
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "PLATFORM_SETTINGS_UPDATE",
        changes: {
          before,
          after: {
            selfRegistration: { enabled: true },
            phone: { enabled: true, verificationRequired: false },
            sms: { enabled: false },
          },
        },
      }),
    );
  });

  it("rejects invalid merged values with field details", async () => {
    model.findById.mockReturnValue({ lean: () => ({ exec: async () => null }) });
    await expect(
      service.patch(
        { sms: { enabled: true }, phone: { enabled: false } },
        { id: "65f1a2b3c4d5e6f7a8b9c0d0" } as never,
        "req",
      ),
    ).rejects.toMatchObject({
      errorCode: "COMMON_VALIDATION_FAILED",
      details: expect.arrayContaining([
        expect.objectContaining({ field: "sms.enabled" }),
        expect.objectContaining({ field: "phone.enabled" }),
      ]),
    });
    expect(model.updateOne).not.toHaveBeenCalled();
  });
});
