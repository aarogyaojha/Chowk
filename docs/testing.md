# Testing

## Test layers

| Layer         | Status  | Location                                             | Naming          | Purpose                                                            |
| ------------- | ------- | ---------------------------------------------------- | --------------- | ------------------------------------------------------------------ |
| Unit          | Now     | `apps/api/src/**/*.spec.ts`, `packages/shared/test/` | `*.spec.ts`     | Pure logic, guards, helpers, spec lint; no database required       |
| Integration   | Now     | `apps/api/test/integration/`                         | `*.int-spec.ts` | Service + Mongoose/MongoDB behavior, indexes, concurrency, seeding |
| E2E           | Now     | `apps/api/test/e2e/`                                 | `*.e2e-spec.ts` | Full HTTP pipeline, auth, RBAC, envelopes, docs routes             |
| Contract      | Now     | `apps/api/test/e2e/openapi-contract.e2e-spec.ts`     | `*.e2e-spec.ts` | Validates live HTTP responses against `docs/openapi.json`          |
| Component     | Planned | `apps/web/src/**/*.test.tsx`                         | `*.test.tsx`    | UI component behavior and state                                    |
| Storybook     | Planned | `apps/web/stories/`                                  | `*.stories.tsx` | Visual component states and isolation                              |
| Browser E2E   | Planned | `apps/web/tests/`                                    | `*.spec.ts`     | Playwright user journeys across web + API                          |
| Accessibility | Planned | `apps/web/tests/`                                    | `*.spec.ts`     | Automated axe / WCAG checks in Playwright                          |
| Performance   | Planned | `apps/api/test/perf/`, `apps/web/tests/`             | `*.perf.ts`     | Latency and Core Web Vitals budgets                                |

## Commands

| Command                             | Scope                                                    |
| ----------------------------------- | -------------------------------------------------------- |
| `pnpm test`                         | Build `@chowk/shared` and run all workspace tests        |
| `pnpm test:unit`                    | Fast unit-only loop for `@chowk/api` (no Mongo required) |
| `pnpm --filter @chowk/api test:int` | API integration tests against MongoDB                    |
| `pnpm --filter @chowk/api test:e2e` | API E2E and contract tests against MongoDB               |
| `pnpm --filter @chowk/api test:cov` | All API suites with text + lcov coverage enforcement     |

## Coverage thresholds and ratchet rule

Coverage is collected from `apps/api/src/**/*.ts` (excluding `*.spec.ts`, `*.module.ts`, `*.dto.ts`, `*.schema.ts`, `main.ts`, and `scripts/**`).

- **Global minimum**: `85%` statements, `62%` branches, `88%` functions, `85%` lines.
- **Critical paths (`90%` lines and `90%` branches)**:
  - `src/permissions/`
  - `src/auth/guards/`
  - `src/auth/refresh-token.service.ts`
  - `src/common/filters/all-exceptions.filter.ts`

**Ratchet rule:** Raise thresholds as coverage improves; never lower a coverage threshold.

## Test database rules and factories

- Integration and E2E tests require `MONGODB_URI_TEST` (provided by `apps/api/.env.test`).
- `assertSafeTestDatabaseUri` enforces that the database name ends with `_test` before any `dropDatabase()` call.
- Use `apps/api/test/helpers/factories.ts` (`makeShopId`, `buildUserPayload`, `buildRolePayload`, `loginAs`) and `createTestApp` in `apps/api/test/helpers/create-test-app.ts` rather than duplicating setup logic.

## Checklist for every new endpoint

1. **Unit tests**: test service/helper logic and edge cases without a database.
2. **Integration tests**: test MongoDB constraints, indexes, transactions, or concurrency behavior.
3. **E2E tests**: test HTTP status codes, auth/RBAC enforcement, and tenant scoping.
4. **OpenAPI spec**: decorate the controller/DTOs and regenerate `docs/openapi.json` with `pnpm openapi:export`.
5. **Contract tests**: add response validation against `docs/openapi.json` for new response shapes.

## Dependency audit exceptions

`pnpm audit --prod --audit-level high` runs in CI. The following upstream advisories have dated exceptions (reviewed `2026-12-09`) because fixes require major dependency upgrades (`mongoose` 9 / `mongodb` 7, `zod` 4):

| Advisory              | Package   | Severity | Reason                                             | Review date |
| --------------------- | --------- | -------- | -------------------------------------------------- | ----------- |
| `GHSA-qmhq-mh7j-xr7c` | `mongodb` | Critical | Requires `mongodb >= 7.8.0` (`mongoose` 9 upgrade) | 2026-12-09  |
| `GHSA-77w5-j825-v4qm` | `mongodb` | High     | Transitive via `mongoose@8.x`                      | 2026-12-09  |
| `GHSA-mrhx-c7xc-m3w5` | `zod`     | High     | Requires `zod >= 4.6.6` (major v4 migration)       | 2026-12-09  |
