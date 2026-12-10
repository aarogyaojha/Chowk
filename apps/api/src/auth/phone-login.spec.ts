import { shouldLookupPhoneLogin } from "./auth.service";

describe("shouldLookupPhoneLogin", () => {
  it("only looks up a normalized phone while phone login is enabled", () => {
    expect(shouldLookupPhoneLogin(true, "+9779800000000")).toBe(true);
    expect(shouldLookupPhoneLogin(false, "+9779800000000")).toBe(false);
    expect(shouldLookupPhoneLogin(true, null)).toBe(false);
  });
});
