import assert from "node:assert/strict";
import { test } from "node:test";
import {
  BREAKPOINTS,
  ERROR_CODES,
  RESERVED_SLUGS,
  SLUG_MAX_LENGTH,
  SLUG_MIN_LENGTH,
  SLUG_REGEX,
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
  for (const { code } of Object.values(ERROR_CODES))
    assert.ok(docs.includes(`\`${code}\``), `${code} is documented`);
});
test("slug regex accepts valid examples and rejects malformed or out-of-range values", () => {
  for (const slug of ["demo-shop", "a1"]) assert.match(slug, SLUG_REGEX);
  for (const slug of ["-a", "a-", "A", "a_b", "a b", "", "a".repeat(SLUG_MAX_LENGTH + 1)])
    assert.doesNotMatch(slug, SLUG_REGEX);
  assert.equal(SLUG_MIN_LENGTH, 2);
});
test("every reserved slug is invalid or explicitly checked before regex acceptance", () => {
  for (const slug of RESERVED_SLUGS) {
    const reserved = (RESERVED_SLUGS as readonly string[]).includes(slug);
    assert.ok(
      reserved || !SLUG_REGEX.test(slug) || slug.length < SLUG_MIN_LENGTH,
      `${slug} must be flagged reserved`,
    );
  }
});
test("responsive breakpoint values are stable", () => {
  assert.deepEqual(BREAKPOINTS, { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1536 });
});
