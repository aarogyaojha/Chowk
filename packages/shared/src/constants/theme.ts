import type { TemplateType } from "../enums/index.js";

export const THEME_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export const DEFAULT_TEMPLATE_COLORS: Record<`${TemplateType}`, string> = {
  GENERAL: "#15803D",
  TRACKING: "#1D4ED8",
  MENU_QR: "#C2410C",
};

export const SHOP_THEME_PRESETS = [
  { name: "Qevyra Violet", hex: "#6D28D9" },
  { name: "Royal Blue", hex: "#1D4ED8" },
  { name: "Teal", hex: "#0F766E" },
  { name: "Forest Green", hex: "#15803D" },
  { name: "Amber", hex: "#B45309" },
  { name: "Terracotta", hex: "#C2410C" },
  { name: "Crimson", hex: "#BE123C" },
  { name: "Slate", hex: "#334155" },
] as const;

export function isValidHexColor(value: unknown): value is string {
  return typeof value === "string" && THEME_COLOR_REGEX.test(value.trim());
}

export function normalizeHexColor(value: string): string {
  return value.trim().toUpperCase();
}
