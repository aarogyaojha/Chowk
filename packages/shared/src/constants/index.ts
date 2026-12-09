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

export * from "./slug.js";
export * from "./permissions.js";
export * from "./phone.js";
