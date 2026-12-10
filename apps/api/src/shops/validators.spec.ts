import { isValidHttpUrl, isValidPrice } from "./validators";
import { validateSlug } from "@chowk/shared";

describe("shop and catalog validators", () => {
  it("accepts non-negative prices with at most two decimal places", () => {
    expect(isValidPrice(0)).toBe(true);
    expect(isValidPrice(10.25)).toBe(true);
    expect(isValidPrice(-1)).toBe(false);
    expect(isValidPrice(1.001)).toBe(false);
  });
  it("accepts only bounded HTTP URLs", () => {
    expect(isValidHttpUrl("https://example.test/a")).toBe(true);
    expect(isValidHttpUrl("javascript:alert(1)")).toBe(false);
    expect(isValidHttpUrl(`https://example.test/${"a".repeat(500)}`)).toBe(false);
  });
  it("reuses shared slug validation", () => {
    expect(validateSlug("valid-shop")).toEqual({ valid: true });
    expect(validateSlug("admin")).toEqual({ valid: false, reason: "RESERVED" });
    expect(validateSlug("Upper Case").valid).toBe(false);
  });
});
