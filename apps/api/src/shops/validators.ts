import { SHOP_LIMITS } from "@chowk/shared";

export function isValidPrice(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value >= 0 &&
    Math.round(value * 100) === value * 100
  );
}

export function isValidHttpUrl(value: unknown): value is string {
  if (typeof value !== "string" || value.length > SHOP_LIMITS.URL) return false;
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
