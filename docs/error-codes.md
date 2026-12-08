# Chowk error codes

Format: `DOMAIN_REASON`. Add every new code here and in `@chowk/shared` (`packages/shared`) in the same commit. See [API error shape](api-standards.md).

| Code                       | Status | Meaning                              |
| -------------------------- | -----: | ------------------------------------ |
| `COMMON_VALIDATION_FAILED` |    422 | Request validation failed            |
| `COMMON_BAD_REQUEST`       |    400 | Malformed request                    |
| `COMMON_CONFLICT`          |    409 | Request conflicts with existing data |
| `COMMON_NOT_FOUND`         |    404 | Resource not found                   |
| `COMMON_INTERNAL_ERROR`    |    500 | Unexpected server failure            |
| `COMMON_RATE_LIMITED`      |    429 | Request rate exceeded                |
| `AUTH_INVALID_CREDENTIALS` |    401 | Credentials are invalid              |
| `AUTH_UNAUTHENTICATED`     |    401 | Authentication required              |
| `AUTH_TOKEN_EXPIRED`       |    401 | Authentication token expired         |
| `AUTH_FORBIDDEN`           |    403 | Action is not permitted              |
| `SHOP_SLUG_TAKEN`          |    409 | Shop slug is already assigned        |
| `SHOP_SLUG_RESERVED`       |    422 | Shop slug is reserved                |
| `SHOP_NOT_FOUND`           |    404 | Shop does not exist                  |
| `SHOP_TEMPLATE_INVALID`    |    422 | Template is unsupported              |
| `TRACKING_NOT_FOUND`       |    404 | Tracking record does not exist       |
