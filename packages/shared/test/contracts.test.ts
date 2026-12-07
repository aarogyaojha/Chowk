import assert from "node:assert/strict";
import { test } from "node:test";
import { ERROR_CODES, RESERVED_SLUGS, SLUG_REGEX } from "../src/index.js";
test("error codes are unique and valid", () => {
  const values = Object.values(ERROR_CODES);
  assert.equal(new Set(values.map(({ code }) => code)).size, values.length);
  for (const { code, status } of values) {
    assert.match(code, /^[A-Z]+_[A-Z0-9_]+$/);
    assert.ok(status >= 400 && status <= 599);
  }
});
test("slug regex and reserved slugs", () => {
  assert.match("my-shop-2", SLUG_REGEX);
  assert.doesNotMatch("My_shop", SLUG_REGEX);
  for (const slug of ["superadmin", "admin", "api", "_next"])
    assert.ok((RESERVED_SLUGS as readonly string[]).includes(slug));
});
