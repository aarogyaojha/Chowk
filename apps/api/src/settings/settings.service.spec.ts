import { DEFAULT_PLATFORM_SETTINGS } from "@chowk/shared";
import { mergePlatformSettings, SettingsService } from "./settings.service";

describe("mergePlatformSettings", () => {
  it("preserves omitted switches and replaces provided values", () => {
    expect(
      mergePlatformSettings(DEFAULT_PLATFORM_SETTINGS, { selfRegistration: { enabled: true } }),
    ).toEqual({
      selfRegistration: { enabled: true },
      phone: { enabled: true },
    });
  });
  it("keeps defaults for an empty patch", () => {
    expect(mergePlatformSettings(DEFAULT_PLATFORM_SETTINGS, {})).toEqual(DEFAULT_PLATFORM_SETTINGS);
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
    });
  });
  it("returns stored values", async () => {
    const stored = { selfRegistration: { enabled: true }, phone: { enabled: false } };
    model.findById.mockReturnValue({ lean: () => ({ exec: async () => stored }) });
    await expect(service.get()).resolves.toEqual(stored);
  });
  it("persists merged values and audits before and after", async () => {
    const before = { selfRegistration: { enabled: false }, phone: { enabled: true } };
    model.findById.mockReturnValue({ lean: () => ({ exec: async () => before }) });
    model.updateOne.mockReturnValue({ exec: async () => ({ modifiedCount: 1 }) });
    const actor = { id: "65f1a2b3c4d5e6f7a8b9c0d0" } as never;
    await expect(
      service.patch({ selfRegistration: { enabled: true } }, actor, "req"),
    ).resolves.toEqual({ selfRegistration: { enabled: true }, phone: { enabled: true } });
    expect(model.updateOne).toHaveBeenCalled();
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "PLATFORM_SETTINGS_UPDATE",
        changes: {
          before,
          after: { selfRegistration: { enabled: true }, phone: { enabled: true } },
        },
      }),
    );
  });
  it("rejects invalid merged values", async () => {
    model.findById.mockReturnValue({ lean: () => ({ exec: async () => null }) });
    await expect(
      service.patch(
        { phone: { enabled: "no" } as never },
        { id: "65f1a2b3c4d5e6f7a8b9c0d0" } as never,
        "req",
      ),
    ).rejects.toMatchObject({ errorCode: "COMMON_VALIDATION_FAILED" });
    expect(model.updateOne).not.toHaveBeenCalled();
  });
});
