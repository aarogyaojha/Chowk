import * as argon2 from "argon2";
import { UserStatus } from "@chowk/shared";
import { isDuplicateKeyError, RegistrationService } from "./registration.service";

jest.mock("argon2", () => {
  const actual = jest.requireActual<typeof import("argon2")>("argon2");
  return {
    ...actual,
    hash: jest.fn((...args: Parameters<typeof actual.hash>) => actual.hash(...args)),
  };
});

const query = (value: unknown) => ({ lean: () => ({ exec: async () => value }) });

describe("RegistrationService", () => {
  const settings = { get: jest.fn() };
  const audit = { log: jest.fn() };
  const users = { findOne: jest.fn(), create: jest.fn() };
  const service = new RegistrationService(users as never, settings as never, audit as never);
  const dto = { name: "Test User", email: "TEST@example.com", password: "Password123!" };

  beforeEach(() => jest.clearAllMocks());

  it("rejects when self registration is disabled", async () => {
    settings.get.mockResolvedValue({
      selfRegistration: { enabled: false },
      phone: { enabled: true },
    });
    await expect(service.register(dto, "req")).rejects.toMatchObject({
      errorCode: "AUTH_REGISTRATION_DISABLED",
    });
    expect(users.create).not.toHaveBeenCalled();
  });

  it("creates a pending self-registered user", async () => {
    settings.get.mockResolvedValue({
      selfRegistration: { enabled: true },
      phone: { enabled: true },
    });
    users.findOne.mockReturnValue(query(null));
    users.create.mockResolvedValue({});
    await expect(service.register(dto, "req")).resolves.toEqual({ message: expect.any(String) });
    expect(users.create).toHaveBeenCalledWith(
      expect.objectContaining({
        email: "test@example.com",
        status: UserStatus.PENDING,
        registeredVia: "SELF",
        roleIds: [],
      }),
    );
  });

  it("blocks phone input when the phone switch is disabled", async () => {
    settings.get.mockResolvedValue({
      selfRegistration: { enabled: true },
      phone: { enabled: false },
    });
    await expect(
      service.register({ ...dto, phone: "+9779800000000" }, "req"),
    ).rejects.toMatchObject({ errorCode: "PHONE_DISABLED" });
  });

  it("rejects invalid phone input", async () => {
    settings.get.mockResolvedValue({
      selfRegistration: { enabled: true },
      phone: { enabled: true },
    });
    await expect(service.register({ ...dto, phone: "invalid" }, "req")).rejects.toMatchObject({
      errorCode: "COMMON_VALIDATION_FAILED",
    });
  });

  it("hashes duplicate registration passwords, audits without exposing them, and acknowledges", async () => {
    const duplicate = { _id: { toString: () => "65f1a2b3c4d5e6f7a8b9c0d0" } };
    settings.get.mockResolvedValue({
      selfRegistration: { enabled: true },
      phone: { enabled: true },
    });
    users.findOne.mockReturnValue(query(duplicate));
    await expect(service.register(dto, "req")).resolves.toEqual({ message: expect.any(String) });
    expect(users.create).not.toHaveBeenCalled();
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "REGISTER_DUPLICATE_IGNORED",
        changes: expect.not.objectContaining({ password: dto.password }),
      }),
    );
  });

  it("accepts valid phone input and stores the optional registration note", async () => {
    settings.get.mockResolvedValue({
      selfRegistration: { enabled: true },
      phone: { enabled: true },
    });
    users.findOne.mockReturnValue(query(null));
    users.create.mockResolvedValue({});
    await service.register(
      { ...dto, phone: "+9779800000000", note: "Interested in selling" },
      "req",
    );
    expect(users.create).toHaveBeenCalledWith(
      expect.objectContaining({
        phone: "+9779800000000",
        registrationNote: "Interested in selling",
      }),
    );
  });

  it("absorbs a concurrent unique-key conflict and audits the conflicting user", async () => {
    const conflict = { _id: { toString: () => "65f1a2b3c4d5e6f7a8b9c0d0" } };
    settings.get.mockResolvedValue({
      selfRegistration: { enabled: true },
      phone: { enabled: true },
    });
    users.findOne.mockReturnValueOnce(query(null)).mockReturnValueOnce(query(conflict));
    users.create.mockRejectedValue({ code: 11000 });
    await expect(service.register(dto, "req")).resolves.toEqual({ message: expect.any(String) });
    expect(audit.log).toHaveBeenCalledWith(
      expect.objectContaining({ action: "REGISTER_DUPLICATE_IGNORED" }),
    );
  });

  it("propagates non-duplicate create failures", async () => {
    settings.get.mockResolvedValue({
      selfRegistration: { enabled: true },
      phone: { enabled: true },
    });
    users.findOne.mockReturnValue(query(null));
    const error = new Error("database unavailable");
    users.create.mockRejectedValue(error);
    await expect(service.register(dto, "req")).rejects.toBe(error);
  });

  it("executes password hashing on both fresh and duplicate registrations so timing paths match", async () => {
    const hashSpy = argon2.hash as jest.Mock;
    settings.get.mockResolvedValue({
      selfRegistration: { enabled: true },
      phone: { enabled: true },
    });
    users.findOne.mockReturnValueOnce(query(null));
    users.create.mockResolvedValue({});
    await service.register(dto, "req-fresh");
    expect(hashSpy).toHaveBeenCalledTimes(1);

    hashSpy.mockClear();
    const duplicate = { _id: { toString: () => "65f1a2b3c4d5e6f7a8b9c0d0" } };
    users.findOne.mockReturnValueOnce(query(duplicate));
    await service.register(dto, "req-dup");
    expect(hashSpy).toHaveBeenCalledTimes(1);
  });

  it("recognizes only Mongo duplicate key errors", () => {
    expect(isDuplicateKeyError({ code: 11000 })).toBe(true);
    expect(isDuplicateKeyError({ code: 11001 })).toBe(false);
    expect(isDuplicateKeyError({})).toBe(false);
    expect(isDuplicateKeyError(null)).toBe(false);
    expect(isDuplicateKeyError("11000")).toBe(false);
  });
});
