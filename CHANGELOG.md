# Changelog

All notable changes are documented here. This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.2.1] - 2026-12-09

### Fixed

- Enforced Node 24 engine via `.npmrc` (`engine-strict=true`) and ignored generated `apps/web/next-env.d.ts`.
- Hardened JWT signing/verification (`HS256`, issuer `chowk-api`, audience `chowk-web`), role escalation checks on create/update, self-lockout protection, and refresh token revocation on password/role changes.
- Guarded `createTestApp` `dropDatabase` to require a `_test` database name and added `apps/api/.env.test` with Jest setup loading.
- Documented concurrent refresh family revocation and disabled/pending token rejection in `docs/auth-rbac.md` and `docs/getting-started.md`.

## [0.2.0] - 2026-12-09

### Added

- Shared `PERMISSIONS` registry, scope helpers, `UserStatus`/`RoleScope` enums, auth/RBAC error codes, and `normalizePhone()` E.164 helper.
- API authentication (JWT access tokens, rotating httpOnly refresh tokens with reuse detection), permission-based RBAC guards, users/roles/permissions endpoints, audit logging, and idempotent superadmin seeding.
- Auth and RBAC documentation (`docs/auth-rbac.md`) and ADR 0007 (`docs/adr/0007-permission-based-rbac.md`).
- MongoDB service container in CI workflow and bumped GitHub Actions to `v7`.

### Changed

- Updated `docs/api-standards.md` request ID example and auth row, `docs/templates.md` `GENERAL` contact row, `docs/getting-started.md` env/seeding docs, and `AGENTS.md` rules.

## [0.1.2] - 2026-12-08

### Fixed

- Corrected CI pnpm cache setup order and added the workspace build to CI.
- Centralized API bootstrap configuration and tightened exception logging and message handling.

### Added

- Added shared slug validation helpers and applied them to public shop routes.

## [0.1.1] - 2026-12-08

### Fixed

- Hardened API exception mapping, validation details, request IDs, pagination detection, throttling, and malformed API responses.
- Made workspace typechecking cover every app and package TypeScript project.
- Corrected generic error contracts and slug validation length handling.

### Added

- Added generic shared error codes and expanded contract, API, and client tests.
- Removed the unused MongoDB memory server dependency and declared required install build scripts.

## [0.0.0] - 2026-12-07

### Added

- Initial Chowk project baseline.
