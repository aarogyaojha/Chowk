import { ApiClientError } from "./api-client";

export function friendlyErrorMessage(error: unknown, fallback = "Something went wrong."): string {
  if (error instanceof ApiClientError) {
    switch (error.code) {
      case "AUTH_INVALID_CREDENTIALS":
        return "Invalid email/phone or password.";
      case "AUTH_ACCOUNT_PENDING":
        return "Your account is pending administrator approval.";
      case "AUTH_ACCOUNT_DISABLED":
        return "Your account has been disabled. Contact an administrator.";
      case "AUTH_REGISTRATION_DISABLED":
        return "Self-registration is currently disabled.";
      case "COMMON_RATE_LIMITED":
        return "Too many attempts. Please wait a moment and try again.";
      case "COMMON_CONFLICT":
        return error.message || "This item cannot be modified because it is still in use.";
      case "SHOP_SLUG_TAKEN":
        return "This shop slug is already taken.";
      case "SHOP_SLUG_RESERVED":
        return "This shop slug is reserved.";
      case "SHOP_TEMPLATE_INVALID":
        return "This feature is not available for this shop template.";
      case "TRACKING_NOT_FOUND":
        return "No matching service record was found.";
      case "USER_EMAIL_TAKEN":
        return "This admin email is already in use.";
      case "COMMON_VALIDATION_FAILED":
        return error.details[0]?.message ?? "Please check the highlighted fields.";
      default:
        return error.message || fallback;
    }
  }
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

export function extractFieldErrors(error: unknown): Record<string, string> {
  if (!(error instanceof ApiClientError) || error.code !== "COMMON_VALIDATION_FAILED") {
    return {};
  }
  const map: Record<string, string> = {};
  for (const detail of error.details) {
    if (detail.field && !map[detail.field]) {
      map[detail.field] = detail.message;
    }
  }
  return map;
}
