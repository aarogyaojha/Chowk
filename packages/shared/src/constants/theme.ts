import type { TemplateType } from "../enums/index.js";

export const THEME_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export const DEFAULT_TEMPLATE_COLORS: Record<`${TemplateType}`, string> = {
  GENERAL: "#15803d",
  TRACKING: "#1d4ed8",
  MENU_QR: "#c2410c",
};

export const SHOP_THEME_PRESETS = [
  { name: "Forest Green", hex: "#15803d" },
  { name: "Royal Blue", hex: "#1d4ed8" },
  { name: "Terracotta", hex: "#c2410c" },
  { name: "Teal", hex: "#0f766e" },
  { name: "Deep Purple", hex: "#7c3aed" },
  { name: "Crimson", hex: "#be123c" },
  { name: "Amber", hex: "#b45309" },
  { name: "Slate", hex: "#334155" },
] as const;

export function isValidHexColor(value: unknown): value is string {
  return typeof value === "string" && THEME_COLOR_REGEX.test(value.trim());
}

export function normalizeHexColor(value: string): string {
  return value.trim().toLowerCase();
}
