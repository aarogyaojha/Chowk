export const ERROR_CODES = {
  COMMON_VALIDATION_FAILED: {
    code: "COMMON_VALIDATION_FAILED",
    status: 422,
    message: "Request validation failed",
  },
  COMMON_BAD_REQUEST: { code: "COMMON_BAD_REQUEST", status: 400, message: "Malformed request" },
  COMMON_CONFLICT: {
    code: "COMMON_CONFLICT",
    status: 409,
    message: "Request conflicts with existing data",
  },
  AUTH_UNAUTHENTICATED: {
    code: "AUTH_UNAUTHENTICATED",
    status: 401,
    message: "Authentication required",
  },
  COMMON_NOT_FOUND: { code: "COMMON_NOT_FOUND", status: 404, message: "Resource not found" },
  COMMON_INTERNAL_ERROR: {
    code: "COMMON_INTERNAL_ERROR",
    status: 500,
    message: "Unexpected server failure",
  },
  COMMON_RATE_LIMITED: {
    code: "COMMON_RATE_LIMITED",
    status: 429,
    message: "Request rate exceeded",
  },
  AUTH_INVALID_CREDENTIALS: {
    code: "AUTH_INVALID_CREDENTIALS",
    status: 401,
    message: "Credentials are invalid",
  },
  AUTH_TOKEN_EXPIRED: {
    code: "AUTH_TOKEN_EXPIRED",
    status: 401,
    message: "Authentication token expired",
  },
  AUTH_FORBIDDEN: { code: "AUTH_FORBIDDEN", status: 403, message: "Action is not permitted" },
  SHOP_SLUG_TAKEN: {
    code: "SHOP_SLUG_TAKEN",
    status: 409,
    message: "Shop slug is already assigned",
  },
  SHOP_SLUG_RESERVED: { code: "SHOP_SLUG_RESERVED", status: 422, message: "Shop slug is reserved" },
  SHOP_NOT_FOUND: { code: "SHOP_NOT_FOUND", status: 404, message: "Shop does not exist" },
  SHOP_TEMPLATE_INVALID: {
    code: "SHOP_TEMPLATE_INVALID",
    status: 422,
    message: "Template is unsupported",
  },
  TRACKING_NOT_FOUND: {
    code: "TRACKING_NOT_FOUND",
    status: 404,
    message: "Tracking record does not exist",
  },
} as const;
export type ErrorCode = keyof typeof ERROR_CODES;
