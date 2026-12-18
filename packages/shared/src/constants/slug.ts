export const SLUG_MIN_LENGTH = 2;
export const SLUG_MAX_LENGTH = 50;
export const SLUG_REGEX = /^(?=.{2,50}$)[a-z0-9]+(?:-[a-z0-9]+)*$/;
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
  "web",
  "track",
  "book",
  "menu",
  "how-it-works",
] as const;

const normalizedReservedSlugs = new Set(RESERVED_SLUGS.map((slug) => slug.toLowerCase()));

export function isReservedSlug(slug: string): boolean {
  return normalizedReservedSlugs.has(slug.toLowerCase());
}

export function isValidSlugFormat(slug: string): boolean {
  return slug.length >= SLUG_MIN_LENGTH && slug.length <= SLUG_MAX_LENGTH && SLUG_REGEX.test(slug);
}

export type SlugValidation = { valid: true } | { valid: false; reason: "FORMAT" | "RESERVED" };

export function validateSlug(slug: string): SlugValidation {
  if (isReservedSlug(slug)) return { valid: false, reason: "RESERVED" };
  if (!isValidSlugFormat(slug)) return { valid: false, reason: "FORMAT" };
  return { valid: true };
}
