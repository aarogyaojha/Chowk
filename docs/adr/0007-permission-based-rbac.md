# ADR 0007: Permission-based RBAC

## Context

Chowk needs fine-grained authorization across platform operators and shop-scoped staff without hardcoding role checks in controllers or trusting client-provided tenant IDs.

## Decision

- Define permissions as a `const` registry (`PERMISSIONS`) in `@chowk/shared` with `resource:action` keys, scope (`PLATFORM`, `SHOP`, or `BOTH`), and descriptions.
- Store `roles` and `users` in MongoDB; resolve effective permissions server-side per request as `union(role permissions) + grantedPermissions - deniedPermissions` (deny wins, `*` expands to all unless denied).
- Enforce `shopId` from the authenticated user on every tenant-scoped operation, never from request params or body.
- Issue short-lived JWT access tokens (`sub`, `shopId`, `jti`) and opaque rotating refresh tokens stored hashed in `refreshTokens` with family reuse detection.

## Consequences

- Permissions are type-checked and documented in code; adding a permission requires updating `@chowk/shared` and `docs/auth-rbac.md` together.
- Role or user permission changes take effect on the next request without waiting for JWT expiry.
- Token theft via refresh reuse revokes the entire token family immediately.
