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
  UNIT: 50,
  URL: 500,
  CATEGORIES: 100,
  ITEMS: 2000,
  BULK_CREATE: 200,
  HOURS_ENTRIES: 7,
  SOCIAL_FIELDS: 4,
  TAGS: 10,
  WHAT_WE_DO_EXAMPLES: 3,
  WHAT_WE_DO_ICON: 50,
  HOW_TRACKING_STEPS: 3,
} as const;
export const PUBLIC_SHOP_THROTTLE = { LIMIT: 120, TTL_MS: 60_000 } as const;
export const PUBLIC_TRACK_THROTTLE = { LIMIT: 10, TTL_MS: 60_000 } as const;
export const PUBLIC_SHOP_CACHE_CONTROL = "public, max-age=30, stale-while-revalidate=60" as const;
export const TRACKING_LIMITS = {
  MIN_STEPS: 2,
  MAX_STEPS: 12,
  MIN_STATUSES: 2,
  MAX_STATUSES: 12,
  PHONE_LOOKBACK_DAYS: 90,
  PHONE_MAX_RESULTS: 5,
  TOKEN_BYTES: 16,
  STATUS_KEY_REGEX: /^[a-zA-Z0-9_-]+$/,
} as const;

export const DEFAULT_WORKFLOW_STATUSES = [
  {
    key: "received",
    name: "Received",
    customerLabel: { en: "Received", ne: "प्राप्त भयो" },
    customerDescription: {
      en: "Your item has been received and checked into our system.",
      ne: "तपाईंको सामान प्राप्त भई प्रणालीमा दर्ता गरिएको छ।",
    },
    category: "INITIAL",
    color: "secondary",
    order: 0,
  },
  {
    key: "in_progress",
    name: "In Progress",
    customerLabel: { en: "In Progress", ne: "काम भइरहेको छ" },
    customerDescription: {
      en: "Our team is actively working on your item.",
      ne: "हाम्रो टोलीले तपाईंको सामानमा काम गरिरहेको छ।",
    },
    category: "IN_PROGRESS",
    color: "default",
    order: 1,
  },
  {
    key: "ready",
    name: "Ready",
    customerLabel: { en: "Ready for Pickup", ne: "लिनको लागि तयार" },
    customerDescription: {
      en: "Work is complete. Your item is ready for collection or delivery.",
      ne: "काम पूरा भएको छ। तपाईंको सामान लिन वा डेलिभरीको लागि तयार छ।",
    },
    category: "READY",
    color: "warning",
    order: 2,
  },
  {
    key: "delivered",
    name: "Delivered",
    customerLabel: { en: "Delivered / Completed", ne: "डेलिभर / सम्पन्न" },
    customerDescription: {
      en: "The order has been completed and returned.",
      ne: "अर्डर पूरा भई फिर्ता गरिएको छ।",
    },
    category: "COMPLETED",
    color: "success",
    order: 3,
  },
  {
    key: "cancelled",
    name: "Cancelled",
    customerLabel: { en: "Cancelled", ne: "रद्द गरियो" },
    customerDescription: {
      en: "This service request was cancelled.",
      ne: "यो सेवा अनुरोध रद्द गरिएको छ।",
    },
    category: "CANCELLED",
    color: "outline",
    order: 4,
  },
] as const;

import type { TemplateType } from "../enums/index.js";

export type TemplateFeature = "catalog" | "tracking" | "qr";

/**
 * Per-template feature flags.
 * MENU_QR will get `catalog` and `qr` back, and TRACKING will get `tracking`
 * when those features return (see docs/deferred-features.md).
 */
export const TEMPLATE_FEATURES: Record<`${TemplateType}`, Record<TemplateFeature, boolean>> = {
  GENERAL: { catalog: true, tracking: false, qr: false },
  MENU_QR: { catalog: true, tracking: false, qr: false },
  TRACKING: { catalog: false, tracking: true, qr: false },
};

export function templateHas(
  templateType: `${TemplateType}` | undefined | null,
  feature: TemplateFeature,
): boolean {
  if (!templateType) return false;
  return TEMPLATE_FEATURES[templateType]?.[feature] ?? false;
}

export * from "./slug.js";
export * from "./permissions.js";
export * from "./phone.js";
export * from "./theme.js";
