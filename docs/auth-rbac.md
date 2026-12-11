# Chowk Authentication and RBAC

Catalog permissions are BOTH scoped. `shop-profile:read` and `shop-profile:update` are SHOP scoped. The seeded `shop_admin` role receives these six defaults; seeding merges missing defaults without removing administrator-added permissions.

## Data model

- **Permissions (`@chowk/shared`)**: Defined in code (`PERMISSIONS`), keyed as `resource:action`, each with `scope` (`PLATFORM`, `SHOP`, or `BOTH`) and `description`.
- **Roles (`roles`)**: `name`, `slug` (unique), `description`, `scope` (`PLATFORM | SHOP`), `permissions[]`, `isSystem`, timestamps. Seeded system roles: `superadmin` (`PLATFORM`, `["*"]`, `isSystem: true`) and `shop_admin` (`SHOP`, `catalog:read`, `catalog:create`, `catalog:update`, `catalog:delete`, `shop-profile:read`, `shop-profile:update`, `isSystem: true`). System roles cannot be deleted or renamed; `superadmin` cannot be edited.
- **Users (`users`)**: `email` (unique, lowercase), `phone` (optional, E.164 normalized, unique sparse), `passwordHash` (argon2id), `name`, `status` (`ACTIVE | DISABLED | PENDING`), `shopId` (`ObjectId | null`), `roleIds[]`, `grantedPermissions[]`, `deniedPermissions[]`, `lastLoginAt`, `deletedAt`, timestamps.
- Self-registered users also carry `registeredVia: SELF`, optional `registrationNote`, and `phoneVerifiedAt` (reserved and unused); administrator-created users default to `registeredVia: ADMIN`.
- **Refresh tokens (`refreshTokens`)**: `userId`, `tokenHash` (SHA-256, unique), `familyId`, `expiresAt` (TTL index), `revokedAt`, `replacedBy`, `createdAt`.
- **Audit logs (`auditLogs`)**: `actorId`, `action`, `targetType`, `targetId`, `shopId`, `changes`, `requestId`, `createdAt`.

## Effective permissions

```text
effective = (union(user.roles[].permissions) ∪ user.grantedPermissions) \ user.deniedPermissions
```

- **Deny wins** over both role permissions and `grantedPermissions`.
- **`*` (wildcard)** is allowed only on the `superadmin` role and grants all permissions except any explicitly listed in `deniedPermissions`.
- Effective permissions are computed server-side per request from MongoDB, never read from the JWT.

## Scope and tenant rules

- Shop-scoped users (`shopId !== null`) may only hold `SHOP`-scope roles and `SHOP`/`BOTH` permissions; `shopId` always comes from the authenticated user, never from request body or params.
- Platform users (`shopId === null`) may only hold `PLATFORM`-scope roles and `PLATFORM`/`BOTH` permissions.
- Shop-scoped actors can only read or manage users in their own `shopId` and cannot escalate privileges (assigned role/direct permissions must be a subset of the actor's effective permissions unless the actor has `*`).
- The last active `superadmin` cannot be disabled, deleted, or stripped of the `superadmin` role.

## Token flow

```mermaid
sequenceDiagram
  participant C as Client
  participant A as API
  participant DB as MongoDB

  C->>A: POST /auth/login (identifier, password)
  A->>DB: Verify argon2id hash + status ACTIVE
  A->>DB: Store hashed refresh token (familyId)
  A-->>C: 200 { accessToken, user, effectivePermissions } + Set-Cookie (httpOnly, Lax)

  C->>A: GET /auth/me (Authorization: Bearer accessToken)
  A->>DB: Load user + roles, compute effectivePermissions
  A-->>C: 200 { user, effectivePermissions }

  C->>A: POST /auth/refresh (Cookie: chowk_refresh)
  A->>DB: Rotate token in familyId (reuse revokes whole family)
  A-->>C: 200 { accessToken } + Set-Cookie (new refresh token)
```

- Concurrent refresh requests using the same refresh token revoke the entire token family (there is no grace period yet).
- Access tokens remain valid until expiry, but disabled (`DISABLED`) and pending (`PENDING`) users are rejected on every request because user status is checked from MongoDB in `JwtAuthGuard`.

## Endpoints

| Method | Path                     | Auth / Permission          | Notes                                               |
| ------ | ------------------------ | -------------------------- | --------------------------------------------------- |
| POST   | `/auth/login`            | Public (5/min per IP)      | Email or phone + password; sets refresh cookie      |
| POST   | `/auth/refresh`          | Public (30/min per IP)     | Rotates refresh cookie; detects reuse               |
| POST   | `/auth/logout`           | Authenticated              | Revokes refresh token and clears cookie             |
| GET    | `/auth/me`               | Authenticated              | Returns current user and `effectivePermissions`     |
| GET    | `/permissions`           | Authenticated              | Returns permission registry                         |
| GET    | `/settings`              | `settings:read`            | Reads platform feature switches                     |
| PATCH  | `/settings`              | `settings:update`          | Updates switches and audits before/after values     |
| GET    | `/settings/public`       | Public                     | Returns only the two public feature flags           |
| POST   | `/auth/register`         | Public (5/hour per IP)     | Creates a pending, roleless self-registration       |
| GET    | `/roles`                 | `roles:read`               | Shop-scoped actors see only `SHOP` roles            |
| GET    | `/roles/:id`             | `roles:read`               | Shop-scoped actors restricted to `SHOP` roles       |
| POST   | `/roles`                 | `roles:create`             | Validates permission keys and scope match           |
| PATCH  | `/roles/:id`             | `roles:update`             | Blocks `superadmin` edits and system role renames   |
| DELETE | `/roles/:id`             | `roles:delete`             | Blocks system roles and roles assigned to users     |
| GET    | `/users`                 | `users:read`               | Paginated; filters `status`, `role`, `shopId`       |
| GET    | `/users/:id`             | `users:read`               | Enforces same `shopId` for shop actors              |
| POST   | `/users`                 | `users:create`             | Enforces `shopId`, scope, and no escalation         |
| POST   | `/users/:id/approve`     | `users:approve`            | Assigns a shop and SHOP roles to a pending user     |
| POST   | `/users/:id/reject`      | `users:approve`            | Soft-deletes a pending user and revokes tokens      |
| PATCH  | `/users/:id`             | `users:update`             | Protects last active superadmin; revokes on disable |
| DELETE | `/users/:id`             | `users:delete`             | Soft delete (`deletedAt`); protects last superadmin |
| PUT    | `/users/:id/roles`       | `users:assign-roles`       | Validates scope, no escalation, last superadmin     |
| PUT    | `/users/:id/permissions` | `users:assign-permissions` | Body `{ grant, deny }`; validates scope/escalation  |

## Adding a new permission

1. Add the `resource:action` entry with `scope` and `description` to `PERMISSIONS` in `packages/shared/src/constants/permissions.ts`.
2. Document the new permission and any affected endpoints in `docs/auth-rbac.md` in the same commit.
3. Run `pnpm --filter @chowk/shared build && pnpm --filter @chowk/shared test`.

- `users:approve` is PLATFORM scope and authorizes platform administrators to approve or reject pending self-registrations. Shop-scoped users cannot hold it.
- `ads:read`, `ads:create`, `ads:update`, `ads:delete` are PLATFORM scope and authorize platform administrators to manage advertisements via `/ads`.
- `tracking:read`, `tracking:create`, `tracking:update`, `tracking:delete` are BOTH scope (added to default `shop_admin` permissions) and authorize workflow and job management under `/shops/:shopId/tracking`.

Self-registration is disabled by default and requires administrator approval. Valid credentials for a PENDING account return `AUTH_ACCOUNT_PENDING`; invalid credentials remain generic. The `phone.enabled` switch governs new phone values, registration with a phone, and phone login. Turning it off leaves stored numbers unchanged and phone login returns generic invalid credentials.
