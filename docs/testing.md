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
| `pnpm smoke:registration`           | Live HTTP smoke test for settings/registration/approval  |

### Live registration smoke script

Run against a running API server (`BASE_URL` defaults to `http://localhost:3001/api/v1`):

```sh
SUPERADMIN_EMAIL=superadmin@chowk.example SUPERADMIN_PASSWORD=your-password pnpm smoke:registration
```

The script prints raw HTTP responses (redacting `Set-Cookie` and `accessToken` values to their first 8 characters), uses timestamped emails and a random 24-hex `shopId`, and restores the original `selfRegistration` setting on exit. Note: `POST /auth/register` is rate-limited to 5 requests per IP per hour, so running all 6 registrations from a single IP against a default-throttled server will hit `429 COMMON_RATE_LIMITED` on the final step.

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

`pnpm audit --prod --audit-level high` runs in CI with no ignored GitHub Security Advisories. Patched versions are available for the production dependency advisories, so Chowk has no active audit exceptions.
