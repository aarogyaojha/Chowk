import assert from "node:assert/strict";
import { test } from "node:test";
import type { PublicShopHours } from "@chowk/shared";
import { isOpenNow, localized } from "./shop-helpers";

test("localized returns requested language and falls back to en", () => {
  const text = { en: "Basmati Rice", ne: "बासमती चामल" };
  assert.equal(localized(text, "ne"), "बासमती चामल");
  assert.equal(localized(text, "en"), "Basmati Rice");
  assert.equal(localized({ en: "Only English" }, "ne"), "Only English");
  assert.equal(localized({ en: "Fallback", ne: "   " }, "ne"), "Fallback");
  assert.equal(localized(undefined, "ne"), "");
});

test("isOpenNow evaluates Asia/Kathmandu standard and overnight hours", () => {
  const hours: PublicShopHours[] = [
    { day: 0, open: "09:00", close: "18:00", closed: false }, // Sun
    { day: 5, open: "18:00", close: "02:00", closed: false }, // Fri overnight into Sat 02:00
    { day: 6, open: "09:00", close: "18:00", closed: true }, // Sat closed during day
  ];

  // 2026-12-13 is Sunday. 10:00 NPT = 04:15 UTC
  assert.equal(isOpenNow(hours, new Date("2026-12-13T04:15:00Z")), true);
  // Sunday 18:00 NPT = 12:15 UTC (exclusive end)
  assert.equal(isOpenNow(hours, new Date("2026-12-13T12:15:00Z")), false);

  // 2026-12-11 is Friday. 23:00 NPT = 17:15 UTC
  assert.equal(isOpenNow(hours, new Date("2026-12-11T17:15:00Z")), true);
  // Saturday 01:30 NPT = Friday 19:45 UTC (still open from Friday overnight)
  assert.equal(isOpenNow(hours, new Date("2026-12-11T19:45:00Z")), true);
  // Saturday 02:00 NPT = Friday 20:15 UTC (closed)
  assert.equal(isOpenNow(hours, new Date("2026-12-11T20:15:00Z")), false);
  // Saturday 11:00 NPT = Saturday 05:15 UTC (closed all day)
  assert.equal(isOpenNow(hours, new Date("2026-12-12T05:15:00Z")), false);
});
