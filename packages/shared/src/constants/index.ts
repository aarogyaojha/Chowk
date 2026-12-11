export const API_PREFIX = "api";
export const API_VERSION = "v1";
export const HEADERS = { REQUEST_ID: "x-request-id" } as const;
export const PAGINATION = { DEFAULT_PAGE: 1, DEFAULT_LIMIT: 20, MAX_LIMIT: 100 } as const;
export const LANGUAGES = ["en", "ne"] as const;
export const DEFAULT_LANGUAGE = "en" as const;
export const BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1536 } as const;
export const JWT_ALGORITHM = "HS256" as const;
export const JWT_ISSUER = "chowk-api" as const;
export const JWT_AUDIENCE = "chowk-web" as const;
export const BUSINESS_TYPES = [
  "KIRANA",
  "HARDWARE",
  "RESTAURANT",
  "HOTEL",
  "GARAGE",
  "TAILOR",
  "SALON",
  "PHARMACY",
  "OTHER",
] as const;
export type BusinessType = (typeof BUSINESS_TYPES)[number];
export const SHOP_LIMITS = {
  NAME: 100,
  TEXT: 2000,
  URL: 500,
  CATEGORIES: 100,
  ITEMS: 2000,
  BULK_CREATE: 200,
  HOURS_ENTRIES: 7,
  SOCIAL_FIELDS: 4,
  TAGS: 10,
} as const;
export const PUBLIC_SHOP_THROTTLE = { LIMIT: 120, TTL_MS: 60_000 } as const;
export const PUBLIC_TRACK_THROTTLE = { LIMIT: 10, TTL_MS: 60_000 } as const;
export const PUBLIC_SHOP_CACHE_CONTROL = "public, max-age=30, stale-while-revalidate=60" as const;
export const TRACKING_LIMITS = {
  MIN_STEPS: 2,
  MAX_STEPS: 10,
  PHONE_LOOKBACK_DAYS: 90,
  PHONE_MAX_RESULTS: 5,
} as const;

export * from "./slug.js";
export * from "./permissions.js";
export * from "./phone.js";
