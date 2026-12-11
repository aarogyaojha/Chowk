# Chowk error codes

Format: `DOMAIN_REASON`. Add every new code here and in `@chowk/shared` (`packages/shared`) in the same commit. See [API error shape](api-standards.md).

| Code                         | Status | Meaning                                   |
| ---------------------------- | -----: | ----------------------------------------- |
| `COMMON_VALIDATION_FAILED`   |    422 | Request validation failed                 |
| `COMMON_BAD_REQUEST`         |    400 | Malformed request                         |
| `COMMON_CONFLICT`            |    409 | Request conflicts with existing data      |
| `COMMON_NOT_FOUND`           |    404 | Resource not found                        |
| `COMMON_INTERNAL_ERROR`      |    500 | Unexpected server failure                 |
| `COMMON_RATE_LIMITED`        |    429 | Request rate exceeded                     |
| `AUTH_INVALID_CREDENTIALS`   |    401 | Credentials are invalid                   |
| `AUTH_UNAUTHENTICATED`       |    401 | Authentication required                   |
| `AUTH_TOKEN_EXPIRED`         |    401 | Authentication token expired              |
| `AUTH_REFRESH_INVALID`       |    401 | Refresh token is invalid                  |
| `AUTH_FORBIDDEN`             |    403 | Action is not permitted                   |
| `AUTH_ACCOUNT_DISABLED`      |    403 | Account is disabled                       |
| `AUTH_ACCOUNT_PENDING`       |    403 | Account is pending activation             |
| `USER_NOT_FOUND`             |    404 | User does not exist                       |
| `USER_EMAIL_TAKEN`           |    409 | Email is already in use                   |
| `USER_PHONE_TAKEN`           |    409 | Phone number is already in use            |
| `USER_SCOPE_INVALID`         |    422 | User scope configuration is invalid       |
| `ROLE_NOT_FOUND`             |    404 | Role does not exist                       |
| `ROLE_SLUG_TAKEN`            |    409 | Role slug is already in use               |
| `ROLE_SYSTEM_PROTECTED`      |    403 | System role cannot be modified or deleted |
| `ROLE_SCOPE_INVALID`         |    422 | Role scope configuration is invalid       |
| `PERMISSION_UNKNOWN`         |    422 | Permission key is unknown                 |
| `SHOP_SLUG_TAKEN`            |    409 | Shop slug is already assigned             |
| `SHOP_SLUG_RESERVED`         |    422 | Shop slug is reserved                     |
| `SHOP_NOT_FOUND`             |    404 | Shop does not exist                       |
| `SHOP_ADMIN_NOT_ALLOWED`     |    422 | Shop admins are not allowed for this shop |
| `CATALOG_CATEGORY_NOT_FOUND` |    404 | Catalog category does not exist           |
| `CATALOG_ITEM_NOT_FOUND`     |    404 | Catalog item does not exist               |
| `SHOP_TEMPLATE_INVALID`      |    422 | Template is unsupported                   |
| `TRACKING_NOT_FOUND`         |    404 | Tracking record does not exist            |
| `AUTH_REGISTRATION_DISABLED` |    403 | Self-registration is disabled             |
| `AUTH_OTP_INVALID`           |    422 | Verification code is invalid or expired   |
| `PHONE_DISABLED`             |    409 | Phone numbers are disabled                |
| `PHONE_NOT_SET`              |    409 | Phone number is not set                   |
| `PHONE_ALREADY_VERIFIED`     |    409 | Phone number is already verified          |
| `SMS_DISABLED`               |    409 | SMS notifications are disabled            |
| `SMS_PROVIDER_UNAVAILABLE`   |    503 | SMS provider is unavailable               |
| `SMS_SEND_FAILED`            |    502 | Failed to send SMS message                |
| `USER_NOT_PENDING`           |    409 | User is not pending approval              |
| `AD_NOT_FOUND`               |    404 | Ad does not exist                         |
