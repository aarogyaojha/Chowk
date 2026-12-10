import assert from "node:assert/strict";
import { test } from "node:test";
import {
  getPermissionScope,
  isPermissionAllowedForScope,
  isValidPermission,
  normalizePhone,
  PERMISSIONS,
  RoleScope,
} from "../src/index.js";

test("PERMISSIONS keys are unique, format-valid, and have scope and description", () => {
  const keys = Object.keys(PERMISSIONS);
  assert.equal(new Set(keys).size, keys.length);
  for (const key of keys) {
    assert.match(key, /^[a-z-]+:[a-z-]+$/);
    const entry = PERMISSIONS[key as keyof typeof PERMISSIONS];
    assert.ok(["PLATFORM", "SHOP", "BOTH"].includes(entry.scope), key);
    assert.ok(entry.description.trim().length > 0, key);
    assert.equal(isValidPermission(key), true);
    assert.equal(getPermissionScope(key), entry.scope);
  }
  assert.equal(isValidPermission("unknown:perm"), false);
  assert.equal(getPermissionScope("unknown:perm"), undefined);
});

test("isPermissionAllowedForScope enforces PLATFORM vs SHOP", () => {
  assert.equal(isPermissionAllowedForScope("shops:read", RoleScope.PLATFORM), true);
  assert.equal(isPermissionAllowedForScope("shops:read", RoleScope.SHOP), false);
  assert.equal(isPermissionAllowedForScope("users:read", RoleScope.PLATFORM), true);
  assert.equal(isPermissionAllowedForScope("users:read", RoleScope.SHOP), true);
  assert.equal(isPermissionAllowedForScope("unknown:perm", RoleScope.SHOP), false);
});

test("normalizePhone normalizes Nepal and E.164 numbers", () => {
  assert.equal(normalizePhone("9841234567"), "+9779841234567");
  assert.equal(normalizePhone("09841234567"), "+9779841234567");
  assert.equal(normalizePhone("984-123 4567"), "+9779841234567");
  assert.equal(normalizePhone("+977 9841 234567"), "+9779841234567");
  assert.equal(normalizePhone("9779841234567"), "+9779841234567");
  assert.equal(normalizePhone("014412345"), "+97714412345");
  assert.equal(normalizePhone("+1 415 555 2671"), "+14155552671");
  assert.equal(normalizePhone("009779841234567"), "+9779841234567");
});

test("normalizePhone rejects invalid inputs", () => {
  for (const invalid of ["", "   ", "abc", "123", "+977123", "+0123456789", "9841234567890123"]) {
    assert.equal(normalizePhone(invalid), null, invalid);
  }
});
