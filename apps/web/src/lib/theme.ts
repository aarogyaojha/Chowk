import type { CSSProperties } from "react";
import { isValidHexColor, normalizeHexColor } from "@chowk/shared";

function srgbChannel(byte: number): number {
  const c = byte / 255;
  return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
}

export function getContrastColor(hex: string): "#ffffff" | "#1c1917" {
  const clean = hex.replace("#", "");
  const r = Number.parseInt(clean.slice(0, 2), 16);
  const g = Number.parseInt(clean.slice(2, 4), 16);
  const b = Number.parseInt(clean.slice(4, 6), 16);
  const luminance = 0.2126 * srgbChannel(r) + 0.7152 * srgbChannel(g) + 0.0722 * srgbChannel(b);
  return luminance > 0.35 ? "#1c1917" : "#ffffff";
}

export function buildShopThemeStyle(themeColor?: string | null): CSSProperties | undefined {
  if (!themeColor || !isValidHexColor(themeColor)) {
    return undefined;
  }
  const normalized = normalizeHexColor(themeColor);
  return {
    "--accent": normalized,
    "--accent-contrast": getContrastColor(normalized),
  } as CSSProperties;
}
