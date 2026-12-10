import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BREAKPOINTS,
  ERROR_CODES,
  isReservedSlug,
  isValidSlugFormat,
  RESERVED_SLUGS,
  SLUG_MAX_LENGTH,
  validateSlug,
} from "../src/index.js";

test("ERROR_CODES have unique DOMAIN_REASON codes and valid HTTP statuses", () => {
  const values = Object.values(ERROR_CODES);
  assert.equal(new Set(values.map(({ code }) => code)).size, values.length);
  for (const { code, status } of values) {
    assert.match(code, /^[A-Z]+_[A-Z0-9]+(?:_[A-Z0-9]+)*$/);
    assert.ok(status >= 400 && status <= 599);
  }
});

test("every error code is documented", async () => {
  const { readFile } = await import("node:fs/promises");
  const docs = await readFile(new URL("../../../docs/error-codes.md", import.meta.url), "utf8");
  for (const { code } of Object.values(ERROR_CODES)) {
    const markdownCode = String.fromCharCode(96) + code + String.fromCharCode(96);
    assert.ok(docs.includes(markdownCode), code + " is documented");
  }
});

test("validateSlug accepts valid lowercase shop slugs", () => {
  for (const slug of ["demo-shop", "a1", "shop-2"]) {
    assert.deepEqual(validateSlug(slug), { valid: true });
    assert.equal(isValidSlugFormat(slug), true);
  }
});

test("validateSlug rejects malformed slugs with FORMAT reason", () => {
  for (const slug of [
    "-a",
    "a-",
    "a--b",
    "A",
    "a_b",
    "a b",
    "",
    "a",
    "a".repeat(SLUG_MAX_LENGTH + 1),
  ]) {
    assert.deepEqual(validateSlug(slug), { valid: false, reason: "FORMAT" }, slug);
    assert.equal(isValidSlugFormat(slug), false, slug);
  }
});

test("validateSlug rejects every reserved slug with RESERVED reason", () => {
  for (const slug of RESERVED_SLUGS)
    assert.deepEqual(validateSlug(slug), { valid: false, reason: "RESERVED" }, slug);
  assert.equal(isReservedSlug("ADMIN"), true);
});

test("responsive breakpoint values are stable", () => {
  assert.deepEqual(BREAKPOINTS, { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1536 });
});

test("platform settings validator accepts well-shaped settings and rejects malformed settings", async () => {
  const { DEFAULT_PLATFORM_SETTINGS, validatePlatformSettings } = await import("../src/index.js");
  assert.deepEqual(DEFAULT_PLATFORM_SETTINGS, {
    selfRegistration: { enabled: false },
    phone: { enabled: true, verificationRequired: false },
    sms: { enabled: false },
  });
  assert.deepEqual(validatePlatformSettings(DEFAULT_PLATFORM_SETTINGS), { valid: true });
  assert.deepEqual(
    validatePlatformSettings({
      ...DEFAULT_PLATFORM_SETTINGS,
      phone: { enabled: "yes", verificationRequired: false },
    }),
    {
      valid: false,
      reason: "INVALID_PHONE",
      details: [{ field: "phone", message: "enabled and verificationRequired must be booleans" }],
    },
  );
  assert.equal(validatePlatformSettings(null).valid, false);
});
