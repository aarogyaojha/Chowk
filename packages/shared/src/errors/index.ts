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
  AUTH_REFRESH_INVALID: {
    code: "AUTH_REFRESH_INVALID",
    status: 401,
    message: "Refresh token is invalid",
  },
  AUTH_FORBIDDEN: { code: "AUTH_FORBIDDEN", status: 403, message: "Action is not permitted" },
  AUTH_ACCOUNT_DISABLED: {
    code: "AUTH_ACCOUNT_DISABLED",
    status: 403,
    message: "Account is disabled",
  },
  AUTH_ACCOUNT_PENDING: {
    code: "AUTH_ACCOUNT_PENDING",
    status: 403,
    message: "Account is pending activation",
  },
  AUTH_REGISTRATION_DISABLED: {
    code: "AUTH_REGISTRATION_DISABLED",
    status: 403,
    message: "Self registration is disabled",
  },
  PHONE_DISABLED: { code: "PHONE_DISABLED", status: 409, message: "Phone numbers are disabled" },
  PHONE_NOT_SET: { code: "PHONE_NOT_SET", status: 409, message: "Phone number is not set" },
  PHONE_ALREADY_VERIFIED: {
    code: "PHONE_ALREADY_VERIFIED",
    status: 409,
    message: "Phone number is already verified",
  },
  SMS_DISABLED: { code: "SMS_DISABLED", status: 409, message: "SMS notifications are disabled" },
  SMS_PROVIDER_UNAVAILABLE: {
    code: "SMS_PROVIDER_UNAVAILABLE",
    status: 503,
    message: "SMS provider is unavailable",
  },
  SMS_SEND_FAILED: {
    code: "SMS_SEND_FAILED",
    status: 502,
    message: "Failed to send SMS message",
  },
  AUTH_OTP_INVALID: {
    code: "AUTH_OTP_INVALID",
    status: 422,
    message: "Verification code is invalid or expired",
  },
  USER_NOT_PENDING: {
    code: "USER_NOT_PENDING",
    status: 409,
    message: "User is not pending approval",
  },
  USER_NOT_FOUND: { code: "USER_NOT_FOUND", status: 404, message: "User does not exist" },
  USER_EMAIL_TAKEN: { code: "USER_EMAIL_TAKEN", status: 409, message: "Email is already in use" },
  USER_PHONE_TAKEN: {
    code: "USER_PHONE_TAKEN",
    status: 409,
    message: "Phone number is already in use",
  },
  USER_SCOPE_INVALID: {
    code: "USER_SCOPE_INVALID",
    status: 422,
    message: "User scope configuration is invalid",
  },
  ROLE_NOT_FOUND: { code: "ROLE_NOT_FOUND", status: 404, message: "Role does not exist" },
  ROLE_SLUG_TAKEN: { code: "ROLE_SLUG_TAKEN", status: 409, message: "Role slug is already in use" },
  ROLE_SYSTEM_PROTECTED: {
    code: "ROLE_SYSTEM_PROTECTED",
    status: 403,
    message: "System role cannot be modified or deleted",
  },
  ROLE_SCOPE_INVALID: {
    code: "ROLE_SCOPE_INVALID",
    status: 422,
    message: "Role scope configuration is invalid",
  },
  PERMISSION_UNKNOWN: {
    code: "PERMISSION_UNKNOWN",
    status: 422,
    message: "Permission key is unknown",
  },
  SHOP_SLUG_TAKEN: {
    code: "SHOP_SLUG_TAKEN",
    status: 409,
    message: "Shop slug is already assigned",
  },
  SHOP_SLUG_RESERVED: { code: "SHOP_SLUG_RESERVED", status: 422, message: "Shop slug is reserved" },
  SHOP_NOT_FOUND: { code: "SHOP_NOT_FOUND", status: 404, message: "Shop does not exist" },
  SHOP_ADMIN_NOT_ALLOWED: {
    code: "SHOP_ADMIN_NOT_ALLOWED",
    status: 422,
    message: "Shop admins are not allowed for this shop",
  },
  CATALOG_CATEGORY_NOT_FOUND: {
    code: "CATALOG_CATEGORY_NOT_FOUND",
    status: 404,
    message: "Catalog category does not exist",
  },
  CATALOG_ITEM_NOT_FOUND: {
    code: "CATALOG_ITEM_NOT_FOUND",
    status: 404,
    message: "Catalog item does not exist",
  },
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
  AD_NOT_FOUND: {
    code: "AD_NOT_FOUND",
    status: 404,
    message: "Ad does not exist",
  },
} as const;
export type ErrorCode = keyof typeof ERROR_CODES;
