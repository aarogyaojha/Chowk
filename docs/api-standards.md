# Chowk API standards

| Topic              | Standard                                                                                                       |
| ------------------ | -------------------------------------------------------------------------------------------------------------- |
| Version and paths  | `/api/v1`; plural noun endpoints; breaking changes use `/api/v2`                                               |
| Format             | JSON, camelCase keys, ISO 8601 UTC dates                                                                       |
| Success            | `{ "success": true, "data": {}, "meta": {} }`; omit `meta` when unused                                         |
| Pagination         | Query `page`, `limit` (maximum 100), `sort`, `order`; meta `{ "page", "limit", "total", "totalPages" }`        |
| Error              | `{ "success": false, "error": { "code", "message", "details": [{ "field", "message" }], "requestId" } }`       |
| Auth               | Bearer JWT access token (`sub`, `shopId`, `jti`); `httpOnly` `SameSite=Lax` refresh cookie on `/api/v1/auth`   |
| Request ID         | Accept/return `X-Request-Id`; include it in errors                                                             |
| Request validation | Validation errors use `COMMON_VALIDATION_FAILED` (422); malformed HTTP requests use `COMMON_BAD_REQUEST` (400) |

## Status mapping

| Status | Use                                |
| ------ | ---------------------------------- |
| 400    | Malformed request                  |
| 401    | Missing or invalid authentication  |
| 403    | Authenticated but forbidden        |
| 404    | Resource not found                 |
| 409    | Conflict                           |
| 422    | Valid syntax, invalid domain input |
| 429    | Rate limit exceeded                |
| 500    | Unexpected server failure          |

## Examples

```http
GET /api/v1/shops?page=1&limit=20&sort=name&order=asc
Authorization: Bearer <access-token>
X-Request-Id: 2a55b5ee-3c99-4c47-8356-a8a8eb1f4d12
```

```json
{
  "success": true,
  "data": [{ "id": "shop_123", "name": "Sample" }],
  "meta": { "page": 1, "limit": 20, "total": 1, "totalPages": 1 }
}
```
