export const API_PREFIX = "api";
export const API_VERSION = "v1";
export const HEADERS = { REQUEST_ID: "x-request-id" } as const;
export const PAGINATION = { DEFAULT_PAGE: 1, DEFAULT_LIMIT: 20, MAX_LIMIT: 100 } as const;
export const LANGUAGES = ["en", "ne"] as const;
export const DEFAULT_LANGUAGE = "en" as const;
export const SLUG_REGEX = /^(?=.{1,50}$)[a-z0-9]+(?:-[a-z0-9]+)*$/;
export const SLUG_MIN_LENGTH = 2;
export const SLUG_MAX_LENGTH = 50;
export const RESERVED_SLUGS = [
  "superadmin",
  "admin",
  "api",
  "login",
  "logout",
  "register",
  "health",
  "static",
  "assets",
  "_next",
  "www",
  "app",
  "dashboard",
  "settings",
  "support",
  "about",
  "contact",
  "pricing",
  "terms",
  "privacy",
] as const;
export const BREAKPOINTS = { sm: 640, md: 768, lg: 1024, xl: 1280, "2xl": 1536 } as const;
