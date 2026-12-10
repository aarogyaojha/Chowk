import { canCompletePhoneLogin, shouldLookupPhoneLogin } from "./auth.service";

describe("shouldLookupPhoneLogin", () => {
  it("only looks up a normalized phone while phone login is enabled", () => {
    expect(shouldLookupPhoneLogin(true, "+9779800000000")).toBe(true);
    expect(shouldLookupPhoneLogin(false, "+9779800000000")).toBe(false);
    expect(shouldLookupPhoneLogin(true, null)).toBe(false);
  });
});

describe("canCompletePhoneLogin", () => {
  it("blocks phone login when phone.enabled is false", () => {
    expect(
      canCompletePhoneLogin({
        phoneEnabled: false,
        verificationRequired: false,
        phoneVerifiedAt: new Date(),
      }),
    ).toBe(false);
  });

  it("allows unverified phone login when verificationRequired is false", () => {
    expect(
      canCompletePhoneLogin({
        phoneEnabled: true,
        verificationRequired: false,
        phoneVerifiedAt: null,
      }),
    ).toBe(true);
  });

  it("blocks unverified phone login when verificationRequired is true", () => {
    expect(
      canCompletePhoneLogin({
        phoneEnabled: true,
        verificationRequired: true,
        phoneVerifiedAt: null,
      }),
    ).toBe(false);
  });

  it("allows verified phone login when verificationRequired is true", () => {
    expect(
      canCompletePhoneLogin({
        phoneEnabled: true,
        verificationRequired: true,
        phoneVerifiedAt: new Date(),
      }),
    ).toBe(true);
  });
});
