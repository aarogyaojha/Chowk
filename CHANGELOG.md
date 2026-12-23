# Changelog

All notable changes are documented here. This project follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added

- TrackIt API integration for `TRACKING` shops: encrypted per-shop `trackitOrgSlug` and `trackitApiKey` configuration in `/admin` and `/superadmin` (`ShopProfileEditor`), server-side proxy in `TrackingService.publicTrack`, and `TRACKIT_API_URL` / `TRACKIT_ENCRYPTION_KEY` config.
- Rebuilt `TRACKING` template (`/speedy-garage`, `/speedy-garage/track`) using shared shop components, inline tracking lookup hero, 3-step `howTrackingWorksSection` (with console editor and additive schema), friendly bilingual tracking statuses, skeleton loader, retryable error states, and `speedy-garage` demo seed updates.
- Qevyra marketing website (`/` Home, `/web`, `/track`, `/book`, `/menu`, `/how-it-works`, `/about`, `/contact`), design tokens, `next-themes` light/dark mode, SVG Q-mark `<Logo />` and favicon, `src/content/site.ts` and `src/content/contact.ts` placeholders, per-page metadata, `og-placeholder.webp`, `sitemap.xml`, and `robots.txt`.
- Prominent shop website link in `ShopHeader` and non-full `ShopFooter` variants (`websiteHref` in `apps/web/src/lib/shop-helpers.ts`) when `shop.social.website` is configured.
- Multi-category shop support (`businessTypes` on `Shop`, `CreateShopDto`, `ShopResponseDto`, `PublicShopDto`, and superadmin shop create/edit forms), with `GET /public/shops/:slug/ads` excluding ads from any of the shop's categories (`$nin`).
- Per-shop custom `themeColor` (`#RRGGBB`) in `@chowk/shared`, `ShopsModule`, `PublicShopDto`, and `ShopProfileEditor`, plus site-wide light/dark mode (`ThemeProvider`, `.dark` tokens, `ThemeToggle`).
- Per-template feature flags (`TEMPLATE_FEATURES` and `templateHas` in `@chowk/shared`) gating `MENU_QR` and `TRACKING` catalog/tracking/QR UI to details-only sites, `GENERAL` 6-item featured fallback, and `docs/deferred-features.md`.
- Tracking workflow and job API (`TrackingModule`, `/shops/:shopId/tracking/*`, `GET /public/shops/:slug/track`, `tracking:*` permissions, `seed:demo` jobs), live `/[slug]/track` stepper, `/admin/tracking`, `/admin/tracking/workflow`, `/admin/qr` printable QR generator, and superadmin Tracking/QR tabs.
- Ads API (`AdsModule`, `GET/POST/PATCH/DELETE /ads`, `GET /public/shops/:slug/ads`, `ads:*` permissions, `AD_NOT_FOUND`, demo ads in `seed:demo`), live `AdSlot`, `/register`, and `/superadmin/{users,roles,ads,settings}` screens.
- `/login`, `/superadmin` (dashboard, shop list/create/edit/delete), `/admin` (dashboard, profile, catalog), shared `CatalogEditor` with bulk add, reusable UI kit, and in-memory JWT + cookie refresh auth with `@tanstack/react-query`.
- Public shop site pages (`/[slug]`, `/[slug]/catalog`, `/[slug]/track`) for `GENERAL`, `MENU_QR`, and `TRACKING` templates with `en`/`ne` language switching, `Noto Sans Devanagari` font, `PublicShop`/`PublicCatalog` shared contracts, and `seed:demo` content refresh for the three demo shops.
- Synced repository and `docs/` documentation (`docs/web-public-site.md`, getting started, architecture, templates, testing, backlog) with current scripts, env vars, and fast-mode workflow.

## [0.6.0] - 2026-12-10

### Added

- Added shop onboarding and profiles, tenant-scoped catalog management, and whitelisted public shop/catalog APIs with shared contracts.
- Added idempotent demo shops and admin accounts, user shop-existence checks, regression coverage, and shops/catalog documentation.

## [0.5.0] - 2026-12-10

### Added

- `SmsProvider` abstraction (`disabled`, `console`, `memory`) with `NODE_ENV` config validation, `OTP_SECRET`, and SMS/OTP rate-limit env variables.
- `otpChallenges` collection with TTL and `userId`/`createdAt` indexes, `OtpService`, `POST /auth/phone/verification/send`, `POST /auth/phone/verification/confirm`, and `phoneVerified` on `GET /auth/me`.
- `sms.enabled` and `phone.verificationRequired` platform settings with cross-field validation (`validatePlatformSettings`) and phone-login verification enforcement.
- `docs/sms-and-otp.md` and `docs/adr/0009-sms-provider-and-phone-verification.md`.

### Fixed

- Atomic dotted-key updates in `PATCH /settings` so concurrent patches to different keys preserve each other.
- Allowed clearing a user's phone number (`null` or empty) even when `phone.enabled` is `false`.
- Reduced `scripts/smoke/registration-flow.sh` to 5 registration requests to stay within the 5/hour throttle.

## [0.4.1] - 2026-12-10

### Added

- `pnpm --filter @chowk/api db:sync-indexes` script to drop obsolete indexes and sync Mongoose schema indexes across all models.
- `pnpm smoke:registration` (`scripts/smoke/registration-flow.sh`) live HTTP smoke test for settings, registration, approval, rejection, and identity reuse, documented in `docs/testing.md`.
- Unit, integration, and E2E tests covering concurrent approval, non-pending transitions, phone switch behavior, shop-admin `AUTH_FORBIDDEN` checks, registration password-hash timing parity, and deleted-identity reuse.

### Fixed

- Replaced `users` `email` and `phone` unique indexes with partial unique indexes (`deletedAt: { $type: "null" }`, plus `phone: { $type: "string" }`) and scoped duplicate checks to `deletedAt: null` so soft-deleted/rejected identities can re-register or be re-created. **Upgrade step:** run `pnpm --filter @chowk/api db:sync-indexes` against existing databases to drop the old unique indexes.
- Changed `POST /users/:id/approve` and `POST /users/:id/reject` to return HTTP `200` instead of `201`, and regenerated `docs/openapi.json`.

## [0.4.0] - 2026-12-10

### Added

- Database-backed platform feature switches, public settings, self-registration, and administrator approval/rejection.
- Phone enable handling and pending account login behavior.

## [0.3.1] - 2026-12-09

### Added

- Negative OpenAPI contract tests for missing required fields, wrong property types, and wrong enum values.

### Fixed

- Made OpenAPI export byte-stable and added the `pnpm check:openapi` CI/fresh-clone drift check; excluded generated OpenAPI JSON from formatting and ESLint hooks.
- Upgraded Mongoose 9, MongoDB 7, Nest Mongoose 12, and Zod 4 to patched dependency versions and removed ignored production audit advisories.
- Aligned Swagger UI, `/docs-json`, and `docs/openapi.json` on the API package version and added the production Swagger startup warning.

### Changed

- Tuned Dependabot for grouped npm minor/patch updates, separate major updates, GitHub Actions updates, and the `chore(deps)` commit prefix.

## [0.3.0] - 2026-12-09

### Added

- Swagger/OpenAPI documentation (`@nestjs/swagger`) at `/api/v1/docs` and `/api/v1/docs-json` controlled by `SWAGGER_ENABLED`, with scoped Helmet CSP relaxation for docs routes only.
- Reusable Swagger helper decorators (`ApiEnvelopeResponse`, `ApiPaginatedResponse`, `ApiErrorResponses`, `ApiPublicRoute`), response/request DTOs, and deterministic `openapi:export` script generating `docs/openapi.json` with CI drift check.
- Split Jest test suites (`test:unit`, `test:int`, `test:e2e`, `test:cov`), shared test factories (`test/helpers/factories.ts`), OpenAPI spec lint, docs route e2e tests, OpenAPI contract tests, and MongoDB integration tests.
- Coverage thresholds with ratchet enforcement, `lcov` CI artifact upload, `pnpm audit --prod --audit-level high` CI check, Dependabot config, and CodeQL workflow.
- `docs/testing.md` and `docs/api-docs.md` guides, plus updated `AGENTS.md`, `CONTRIBUTING.md`, `README.md`, and `SECURITY.md`.

### Fixed

- Chained `build:shared` into root `lint`, `typecheck`, `test`, `dev` (with `@chowk/shared` watch mode), and `build` scripts so fresh clones succeed in order.
- Mapped MongoDB `E11000` duplicate email/phone errors in `UsersService.create` and `update` to `USER_EMAIL_TAKEN` and `USER_PHONE_TAKEN` under concurrent writes.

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
