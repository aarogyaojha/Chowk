import assert from "node:assert/strict";
import test from "node:test";
import { buildShopThemeCssVars, contrastRatio, DEFAULT_SHOP_THEME, deriveShopTheme } from "./theme";

const LIGHT_BG = "#FFFFFF";
const DARK_BG = "#0B0B1F";
const DARK_CARD = "#14143A";

const EDGE_CASES = [
  { name: "violet default", hex: "#6D28D9" },
  { name: "pale yellow", hex: "#FEF08A" },
  { name: "dark green", hex: "#14532D" },
  { name: "white", hex: "#FFFFFF" },
  { name: "black", hex: "#000000" },
  { name: "pure yellow", hex: "#FFFF00" },
  { name: "light gray", hex: "#D1D5DB" },
  { name: "red", hex: "#DC2626" },
  { name: "green", hex: "#16A34A" },
  { name: "mid blue", hex: "#2563EB" },
  { name: "dark navy", hex: "#0F172A" },
];

for (const sample of EDGE_CASES) {
  test(`deriveShopTheme meets WCAG contrast targets for ${sample.name} (${sample.hex})`, () => {
    const theme = deriveShopTheme(sample.hex);

    assert.ok(
      contrastRatio(theme.light.primary, LIGHT_BG) >= 3.0,
      `light primary fill contrast against background too low for ${sample.hex}`,
    );
    assert.ok(
      contrastRatio(theme.light.primaryForeground, theme.light.primary) >= 4.5,
      `light primaryForeground contrast too low for ${sample.hex}`,
    );
    assert.ok(
      contrastRatio(theme.light.primaryText, LIGHT_BG) >= 4.5,
      `light primaryText contrast too low for ${sample.hex}`,
    );
    assert.ok(
      contrastRatio(theme.light.primaryText, theme.light.accentSurface) >= 4.5,
      `light primaryText contrast on accentSurface too low for ${sample.hex}`,
    );
    assert.ok(
      contrastRatio(theme.dark.primaryForeground, theme.dark.primary) >= 4.5,
      `dark primaryForeground contrast too low for ${sample.hex}`,
    );
    assert.ok(
      contrastRatio(theme.dark.primaryText, DARK_CARD) >= 4.5,
      `dark primaryText contrast too low for ${sample.hex}`,
    );
    assert.ok(
      contrastRatio(theme.dark.primaryText, theme.dark.accentSurface) >= 4.5,
      `dark primaryText contrast on accentSurface too low for ${sample.hex}`,
    );
    assert.ok(
      contrastRatio(theme.dark.primary, DARK_BG) >= 3.0,
      `dark primary fill contrast against background too low for ${sample.hex}`,
    );
    assert.ok(
      theme.light.brandGradient.startsWith("linear-gradient(135deg,"),
      "light brandGradient should use 135deg",
    );
    assert.ok(
      theme.dark.brandGradient.startsWith("linear-gradient(135deg,"),
      "dark brandGradient should use 135deg",
    );
  });
}

test("deriveShopTheme is deterministic", () => {
  const first = deriveShopTheme("#2563eb");
  const second = deriveShopTheme("#2563EB");
  assert.deepEqual(first, second);
});

test("deriveShopTheme falls back to default for invalid or empty input", () => {
  assert.deepEqual(deriveShopTheme(undefined), DEFAULT_SHOP_THEME);
  assert.deepEqual(deriveShopTheme(null), DEFAULT_SHOP_THEME);
  assert.deepEqual(deriveShopTheme(""), DEFAULT_SHOP_THEME);
  assert.deepEqual(deriveShopTheme("not-a-hex"), DEFAULT_SHOP_THEME);
  assert.deepEqual(deriveShopTheme("#fff;}body{display:none"), DEFAULT_SHOP_THEME);
});

test("buildShopThemeCssVars returns sanitized variables and undefined for default or injection", () => {
  assert.equal(buildShopThemeCssVars(undefined), undefined);
  assert.equal(buildShopThemeCssVars("#6D28D9"), undefined);
  assert.equal(buildShopThemeCssVars("#fff;}body{display:none"), undefined);

  const vars = buildShopThemeCssVars("#2563eb") as Record<string, string>;
  assert.ok(vars);
  assert.match(vars["--shop-primary-light"], /^#[0-9A-F]{6}$/);
  assert.match(vars["--shop-primary-dark"], /^#[0-9A-F]{6}$/);
  assert.match(vars["--shop-brand-gradient-light"], /^linear-gradient\(135deg,/);
});
