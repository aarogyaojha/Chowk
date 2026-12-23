# Chowk agent instructions

## Summary and layout

Chowk is a multi-tenant shop site builder. See [README](README.md) and the relevant [docs](docs/).

- `apps/web`: Next.js public shop sites (`/[slug]`, `/[slug]/catalog`, `/[slug]/track`) and admin placeholders.
- `apps/api`: NestJS API with Mongoose and MongoDB.
- `packages/shared` (`@chowk/shared`): shared types, constants, enums, and error codes.
- `docs/`: architecture, API, conventions, templates, and ADRs.
- `scripts/`: workspace typecheck and smoke scripts.
- Deferred work and required gates are tracked in [docs/backlog.md](docs/backlog.md).

## Commands

| Command                                    | Purpose                                  |
| ------------------------------------------ | ---------------------------------------- |
| `pnpm install`                             | Install workspace dependencies           |
| `pnpm dev`                                 | Start shared watch, API, and web servers |
| `pnpm build`                               | Build shared, API, and web               |
| `pnpm lint`                                | Build shared and lint workspace          |
| `pnpm typecheck`                           | Build shared and typecheck all packages  |
| `pnpm test`                                | Build shared and run workspace tests     |
| `pnpm test:unit`                           | Run API unit tests                       |
| `pnpm format`                              | Format files                             |
| `pnpm openapi:export`                      | Regenerate `docs/openapi.json`           |
| `pnpm --filter @chowk/api seed:demo`       | Seed or refresh the three demo shops     |
| `pnpm --filter @chowk/web test:responsive` | Run Playwright responsive matrix         |

## Hard rules

- Read this file and only the `docs/` files relevant to the task.
- Do only the requested task; follow `docs/`.
- No magic strings: constants, enums, and error codes live in `@chowk/shared` (`packages/shared`).
- Every new permission must be added in `@chowk/shared` and `docs/auth-rbac.md` in the same commit.
- Every endpoint must be decorated for Swagger and `docs/openapi.json` regenerated (`pnpm openapi:export`) in the same commit.
- Every feature ships with unit plus integration or e2e tests at the right layer.
- Never lower a coverage threshold.
- Every tenant query is scoped by `shopId`; for authenticated shop users, `shopId` always comes from the token/user record, never from request params or body.
- Use Conventional Commits.
- Update `CHANGELOG.md` Unreleased and this Status log after each task.
- Every UI change must pass `pnpm --filter web test:responsive` and be mobile-first; see [responsive standard](docs/responsive.md).
- General Store UI rule: read `docs/templates/general-store/DESIGN.md` before any UI work, reuse existing components, and invent no new tokens.
- Final reply under 15 lines.
- Avoid re-reading unchanged files, large outputs, exploratory refactors, and extra verification. Use targeted searches and line ranges.

## Status log

- Step TRACKIT-API-INTEGRATION (fast track) — 2026-12-23: Integrated `TrackIt` API via org API keys (`trackitOrgSlug` + encrypted `trackitApiKey` on `Shop`, editable by both superadmin and shop admin in `ShopProfileEditor`), server-side proxy in `TrackingService.publicTrack` keeping customers on Chowk, plus `OrgApiKeyGuard` + `/integrations/v1/orgs/:orgSlug/{lookup,tickets/:code}` in `TrackIt`.
- Step TRACKING-TEMPLATE (fast track) — 2026-12-23: Rebuilt `TRACKING` template (`/speedy-garage` and `/speedy-garage/track`) with shared header/hero/what-we-do/our-story/footer/sticky bar, inline tracking lookup, 3-step `howTrackingWorksSection` (additive schema + console Sections editor), friendly EN/NE status labels, skeleton loader, retryable error handling, and `speedy-garage` seed data.
- Step QEVYRA-SITE (fast track) — 2026-12-18: Built Qevyra marketing website (`/`, `/web`, `/track`, `/book`, `/menu`, `/how-it-works`, `/about`, `/contact`), design tokens, `next-themes`, SVG Q-mark logo/favicon, centralized copy/contact placeholders, metadata/OG/sitemap/robots, and reserved marketing slugs.
- Step SHOP-WEBSITE (fast track) — 2026-12-18: Added `websiteHref` helper and surfaced `shop.social.website` in `ShopHeader` and compact/hours `ShopFooter` variants across all shop templates.
- Step MULTI-CAT-ADS (fast track) — 2026-12-18: Added multi-category `businessTypes` to `Shop` (schema, DTOs, `ShopsService`, superadmin create/edit UI) and updated `AdsService.publicForShop` to exclude ads matching any of the shop's categories.
- Step THEME-DARK (fast track) — 2026-12-18: Added per-shop `themeColor` (`@chowk/shared` theme constants, `Shop` schema/DTOs/public response, `ShopProfileEditor` colour picker) and site-wide light/dark mode (`ThemeProvider`, `.dark` CSS tokens, `ThemeToggle`).
- Step FEATURES-OFF (fast track) — 2026-12-16: Gated `MENU_QR` and `TRACKING` catalog/tracking/QR UI behind `TEMPLATE_FEATURES` / `templateHas` in `@chowk/shared` (details-only sites for now), added `GENERAL` 6-item featured fallback, and added `docs/deferred-features.md`.
- Step TRACKING-QR (fast track) — 2026-12-11: Added `TrackingModule` (`/shops/:shopId/tracking/*`, `/public/shops/:slug/track`, `tracking:*` permissions, demo jobs), live `/[slug]/track`, `/admin/tracking`, `/admin/tracking/workflow`, `/admin/qr` (`qrcode`), superadmin Tracking/QR tabs, and polish pass.
- Step WEB-3 (fast track) — 2026-12-11: Added `AdsModule` (`/ads` CRUD, `/public/shops/:slug/ads`, `ads:*` permissions, `AD_NOT_FOUND`, demo ads), live `AdSlot`, `/register`, and `/superadmin/{users,roles,ads,settings}` screens.
- Step WEB-2 (fast track) — 2026-12-11: Added `/login`, in-memory JWT + refresh cookie `AuthProvider`, `@tanstack/react-query` client, Tailwind UI kit, `AdminShell` route guards, `/superadmin` shop management, `/admin` dashboard/profile/catalog, shared `CatalogEditor`, and `docs/admin-ui.md`.
- Step DOCS-SYNC — 2026-12-11: Synced README, CONTRIBUTING, AGENTS, CHANGELOG, and docs with current API, public web pages, env vars, scripts, test counts, and fast-mode rules.
- Step WEB-1 (fast track) — 2026-12-11: Added public shop pages (`/[slug]`, `/[slug]/catalog`, `/[slug]/track`), `PublicShop`/`PublicCatalog` shared types, `public-api.ts` and `shop-helpers.ts` with unit tests, template accents, Noto Sans Devanagari font, and `seed:demo` refresh for the three demo slugs.
- Step API-1 (fast track) — 2026-12-10: Added shop onboarding and profiles, tenant-scoped catalog CRUD and public read APIs, additive shop_admin permissions, demo shops, user shop validation, tests, OpenAPI, docs, and release v0.6.0.

- Step 3B.2 — 2026-12-10: Added SMS provider abstraction, OTP phone verification (`otpChallenges`, send/confirm endpoints, login rule, `/auth/me` `phoneVerified`), `sms`/`verificationRequired` switches, atomic `PATCH /settings`, phone-clear fix, 5-call smoke script, docs/ADR 0009, and release v0.5.0.
- Step 3B.1.1 — 2026-12-10: Fixed partial unique indexes for email/phone reuse after soft delete, added `db:sync-indexes`, returned 200 on approve/reject, split/added unit, integration, and e2e tests, added `smoke:registration`, and prepared release v0.4.1.
- Step 3B.1 — 2026-12-10: Added platform settings, self-registration approval workflow, phone switch, tests, docs, and release v0.4.0.

- Step 3A.3 - 2026-12-09: Fixed OpenAPI drift/hooks and CI artifact handling, upgraded Mongoose/MongoDB/Zod, aligned Swagger version and warnings, proved negative contract validation, tuned Dependabot, and prepared release v0.3.1.
- Step 3A.2 — 2026-12-09: Added Swagger/OpenAPI docs and export, split unit/integration/e2e/contract suites with coverage thresholds, fixed fresh-clone root scripts, added CI audit/CodeQL/Dependabot, and prepared release v0.3.0.
- Step 3A.1 — 2026-12-09: Verified and hardened auth (JWT alg/iss/aud, role escalation, self-lockout, refresh revocation, test DB guard, engine enforcement, and fresh-clone hygiene); prepared release v0.2.1.
- Step 3A — 2026-12-09: Implemented API authentication, users/roles/permissions RBAC, audit logging, seeding, shared permissions/phone helpers, and docs; prepared release v0.2.0.
- Step 2.2 — 2026-12-08: Hardened CI/API bootstrap and added shared slug validation helpers; prepared release v0.1.2.
- Step 2.1 — 2026-12-08: Hardened Step 2 and prepared patch release v0.1.1; verification results recorded with the release task.
- Step 2 — 2026-12-07: Scaffolded shared contracts, API, web placeholders, responsive checks, Mongo Compose, CI, and setup documentation; verified workspace build, lint, typecheck, tests, responsive matrix, and API envelopes.

- Step 1 — 2026-12-07: Initialized repository foundation and documentation.
- Step 1.5 — 2026-12-07: Verified tooling and finalized Chowk project metadata.

## Fast mode (current priority: a complete, running product)

- Goal: working features end to end. Skip releases: no version bumps, no tags, no CHANGELOG, no new docs files (update docs only if a rule changes).
- One conventional commit per task at the end (through the hooks, never --no-verify). Never run git push.
- Checks: run `pnpm lint` and `pnpm typecheck` before committing; run `pnpm --filter @chowk/api test:unit` only when API code changed; do not run the full test suite or coverage. Do not add new tests unless the task says so; never delete or weaken existing ones.
- New API endpoints still need the Swagger decorators (helpers in src/common/swagger) and `pnpm openapi:export` (the swagger unit test checks them).
- Security invariants stay: shopId from the token for shop-scoped actors, SHOP_NOT_FOUND for other shops, public endpoints return whitelisted DTOs only, constants and error codes in packages/shared.
- Sandbox: if a command fails on a sandbox restriction, request elevated permission and retry; stop only if denied and give me the command.
- Do not re-read files you just wrote or print file contents. Final reply: max 6 lines, state how to run it and what to click to check it.

## Docs are part of done (overrides the docs line in Fast mode)

- Every task updates the docs it affects in the SAME commit: README.md (features, run steps, demo logins), docs/getting-started.md (env vars, commands, troubleshooting), docs/architecture.md (flows, modules), the topic doc (shops-and-catalog, web-public-site, auth-rbac, templates, responsive, testing), docs/backlog.md (deferrals), CHANGELOG.md under "Unreleased" (one or two lines, no version bump, no tag), and the AGENTS.md status log.
- API changes: run `pnpm openapi:export` so docs/openapi.json matches; update docs/api-docs.md only if conventions changed. New env var: update the .env.example and getting-started. New permission or error code: update its doc table in the same commit.
- Never document anything you did not verify in the code or by running it. Every command and path written in a doc must exist.
- Create a topic doc only when a new area appears (admin UI, tracking, QR, ads). Keep docs short: tables over prose.
