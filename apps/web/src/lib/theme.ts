import type { CSSProperties } from "react";
import { isValidHexColor } from "@chowk/shared";

const LIGHT_BG = "#FFFFFF";
const DARK_BG = "#0B0B1F";
const DARK_CARD = "#14143A";
const NAVY_INK = "#12123A";
const WHITE_INK = "#FFFFFF";

export interface DerivedThemeMode {
  primary: string;
  primaryHover: string;
  primaryForeground: string;
  primaryText: string;
  accentSurface: string;
  ring: string;
  brandGradient: string;
}

export interface DerivedShopTheme {
  isDefault: boolean;
  adjusted: boolean;
  sourceHex: string;
  light: DerivedThemeMode;
  dark: DerivedThemeMode;
}

export const DEFAULT_SHOP_THEME: DerivedShopTheme = {
  isDefault: true,
  adjusted: false,
  sourceHex: "#6D28D9",
  light: {
    primary: "#6D28D9",
    primaryHover: "#5B21B6",
    primaryForeground: "#FFFFFF",
    primaryText: "#6D28D9",
    accentSurface: "#EDE9FE",
    ring: "#7C3AED",
    brandGradient: "linear-gradient(135deg, #8B3DF0, #3B28D6)",
  },
  dark: {
    primary: "#7C3AED",
    primaryHover: "#6D28D9",
    primaryForeground: "#FFFFFF",
    primaryText: "#A78BFA",
    accentSurface: "#1E1E4D",
    ring: "#A78BFA",
    brandGradient: "linear-gradient(135deg, #8B3DF0, #3B28D6)",
  },
};

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, value));
}

function srgbByteToLinear(byte: number): number {
  const c = byte / 255;
  return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

function linearToSrgbByte(c: number): number {
  const clamped = clamp01(c);
  const v = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
  return Math.round(clamp01(v) * 255);
}

function parseHex(hex: string): [number, number, number] {
  const clean = hex.replace("#", "");
  return [
    Number.parseInt(clean.slice(0, 2), 16),
    Number.parseInt(clean.slice(2, 4), 16),
    Number.parseInt(clean.slice(4, 6), 16),
  ];
}

function formatHex(r: number, g: number, b: number): string {
  const toHex = (n: number) =>
    Math.min(255, Math.max(0, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = parseHex(hex);
  return 0.2126 * srgbByteToLinear(r) + 0.7152 * srgbByteToLinear(g) + 0.0722 * srgbByteToLinear(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const lumA = relativeLuminance(hexA);
  const lumB = relativeLuminance(hexB);
  const lighter = Math.max(lumA, lumB);
  const darker = Math.min(lumA, lumB);
  return (lighter + 0.05) / (darker + 0.05);
}

// sRGB -> OKLCH (Björn Ottosson)
function hexToOklch(hex: string): { L: number; C: number; h: number } {
  const [rByte, gByte, bByte] = parseHex(hex);
  const r = srgbByteToLinear(rByte);
  const g = srgbByteToLinear(gByte);
  const b = srgbByteToLinear(bByte);

  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);

  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bLab = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;

  const C = Math.hypot(a, bLab);
  const h = C < 1e-6 ? 0 : Math.atan2(bLab, a);
  return { L, C, h };
}

function oklchToHex(L: number, C: number, h: number): string {
  const a = C * Math.cos(h);
  const bLab = C * Math.sin(h);

  const l_ = L + 0.3963377774 * a + 0.2158037573 * bLab;
  const m_ = L - 0.1055613458 * a - 0.0638541728 * bLab;
  const s_ = L - 0.0894841775 * a - 1.291485548 * bLab;

  const l = l_ * l_ * l_;
  const m = m_ * m_ * m_;
  const s = s_ * s_ * s_;

  const r = +4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s;
  const g = -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s;
  const b = -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s;

  return formatHex(linearToSrgbByte(r), linearToSrgbByte(g), linearToSrgbByte(b));
}

function mixHex(fgHex: string, bgHex: string, alpha: number): string {
  const [r1, g1, b1] = parseHex(fgHex);
  const [r2, g2, b2] = parseHex(bgHex);
  return formatHex(
    r1 * alpha + r2 * (1 - alpha),
    g1 * alpha + g2 * (1 - alpha),
    b1 * alpha + b2 * (1 - alpha),
  );
}

function adjustLightnessForContrast(
  hex: string,
  againstHex: string,
  minRatio: number,
  direction: "darken" | "lighten",
): { hex: string; changed: boolean } {
  if (contrastRatio(hex, againstHex) >= minRatio) {
    return { hex, changed: false };
  }
  const { L, C, h } = hexToOklch(hex);
  const step = direction === "darken" ? -0.015 : 0.015;
  let currentL = L;
  for (let i = 0; i < 80; i++) {
    currentL = clamp01(currentL + step);
    const candidate = oklchToHex(currentL, C, h);
    if (contrastRatio(candidate, againstHex) >= minRatio) {
      return { hex: candidate, changed: true };
    }
    if ((direction === "darken" && currentL <= 0) || (direction === "lighten" && currentL >= 1)) {
      break;
    }
  }
  return {
    hex: direction === "darken" ? "#000000" : "#FFFFFF",
    changed: true,
  };
}

function pickPrimaryAndForeground(hex: string): {
  primary: string;
  foreground: string;
  adjusted: boolean;
} {
  if (contrastRatio(WHITE_INK, hex) >= 4.5) {
    return { primary: hex, foreground: WHITE_INK, adjusted: false };
  }
  if (contrastRatio(NAVY_INK, hex) >= 4.5) {
    return { primary: hex, foreground: NAVY_INK, adjusted: false };
  }
  const darkened = adjustLightnessForContrast(hex, WHITE_INK, 4.5, "darken");
  return { primary: darkened.hex, foreground: WHITE_INK, adjusted: true };
}

function buildGradient(hex: string): string {
  const { L, C, h } = hexToOklch(hex);
  const lighter = oklchToHex(clamp01(L + 0.07), C, h);
  const darker = oklchToHex(clamp01(L - 0.07), C, h);
  return `linear-gradient(135deg, ${lighter}, ${darker})`;
}

export function deriveShopTheme(inputHex?: string | null): DerivedShopTheme {
  if (!inputHex || !isValidHexColor(inputHex)) {
    return DEFAULT_SHOP_THEME;
  }
  const normalized = inputHex.trim().toUpperCase();
  if (normalized === DEFAULT_SHOP_THEME.sourceHex) {
    return DEFAULT_SHOP_THEME;
  }

  const lightFillAdjusted = adjustLightnessForContrast(normalized, LIGHT_BG, 3.0, "darken");
  const lightPrimaryResult = pickPrimaryAndForeground(lightFillAdjusted.hex);
  const lightAccentSurface = mixHex(normalized, LIGHT_BG, 0.1);
  const lightPrimaryTextBg = adjustLightnessForContrast(normalized, LIGHT_BG, 4.5, "darken").hex;
  const lightPrimaryText = adjustLightnessForContrast(
    lightPrimaryTextBg,
    lightAccentSurface,
    4.5,
    "darken",
  ).hex;
  const lightOklch = hexToOklch(lightPrimaryResult.primary);
  const lightHover = oklchToHex(clamp01(lightOklch.L - 0.06), lightOklch.C, lightOklch.h);

  const darkFillAdjusted = adjustLightnessForContrast(normalized, DARK_BG, 3.0, "lighten");
  const darkPrimaryResult = pickPrimaryAndForeground(darkFillAdjusted.hex);
  const darkAccentSurface = mixHex(normalized, DARK_CARD, 0.22);
  const darkPrimaryTextBg = adjustLightnessForContrast(normalized, DARK_CARD, 4.5, "lighten").hex;
  const darkPrimaryText = adjustLightnessForContrast(
    darkPrimaryTextBg,
    darkAccentSurface,
    4.5,
    "lighten",
  ).hex;
  const darkOklch = hexToOklch(darkPrimaryResult.primary);
  const darkHover = oklchToHex(clamp01(darkOklch.L - 0.06), darkOklch.C, darkOklch.h);

  return {
    isDefault: false,
    adjusted:
      lightFillAdjusted.changed ||
      lightPrimaryResult.adjusted ||
      darkFillAdjusted.changed ||
      darkPrimaryResult.adjusted,
    sourceHex: normalized,
    light: {
      primary: lightPrimaryResult.primary,
      primaryHover: lightHover,
      primaryForeground: lightPrimaryResult.foreground,
      primaryText: lightPrimaryText,
      accentSurface: lightAccentSurface,
      ring: lightPrimaryResult.primary,
      brandGradient: buildGradient(lightPrimaryResult.primary),
    },
    dark: {
      primary: darkPrimaryResult.primary,
      primaryHover: darkHover,
      primaryForeground: darkPrimaryResult.foreground,
      primaryText: darkPrimaryText,
      accentSurface: darkAccentSurface,
      ring: darkPrimaryText,
      brandGradient: buildGradient(darkPrimaryResult.primary),
    },
  };
}

export function buildShopThemeCssVars(themeColor?: string | null): CSSProperties | undefined {
  if (!themeColor || !isValidHexColor(themeColor)) {
    return undefined;
  }
  const derived = deriveShopTheme(themeColor);
  if (derived.isDefault) {
    return undefined;
  }
  return {
    "--shop-primary-light": derived.light.primary,
    "--shop-primary-hover-light": derived.light.primaryHover,
    "--shop-primary-fg-light": derived.light.primaryForeground,
    "--shop-primary-text-light": derived.light.primaryText,
    "--shop-accent-surface-light": derived.light.accentSurface,
    "--shop-ring-light": derived.light.ring,
    "--shop-brand-gradient-light": derived.light.brandGradient,
    "--shop-primary-dark": derived.dark.primary,
    "--shop-primary-hover-dark": derived.dark.primaryHover,
    "--shop-primary-fg-dark": derived.dark.primaryForeground,
    "--shop-primary-text-dark": derived.dark.primaryText,
    "--shop-accent-surface-dark": derived.dark.accentSurface,
    "--shop-ring-dark": derived.dark.ring,
    "--shop-brand-gradient-dark": derived.dark.brandGradient,
  } as CSSProperties;
}
