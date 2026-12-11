# Chowk getting started

## Prerequisites

| Tool           | Version / source              |
| -------------- | ----------------------------- |
| Node.js        | `24` (see `.nvmrc`)           |
| pnpm           | Managed via `corepack enable` |
| Docker Compose | Required for local MongoDB    |

## Setup

```sh
corepack enable
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
docker compose up -d mongo
pnpm --filter @chowk/api seed:demo
pnpm dev
```

- Web runs at `http://localhost:3000`; API runs at `http://localhost:3001/api/v1` (Swagger at `/docs`).
- Root scripts (`dev`, `build`, `lint`, `typecheck`, `test`, `test:unit`, `openapi:export`, `check:openapi`) run `pnpm build:shared` first so `@chowk/shared/dist` is up to date on a fresh clone.
- The web dev server and production build use Next.js webpack (`--webpack`).

## Environment variables

### `apps/api/.env` (`apps/api/src/config.ts`)

| Variable                 | Required    | Default        | Notes                                                                    |
| ------------------------ | ----------- | -------------- | ------------------------------------------------------------------------ |
| `NODE_ENV`               | No          | `development`  | `development`, `test`, or `production`                                   |
| `PORT`                   | No          | `3001`         | API listen port (`1`–`65535`)                                            |
| `MONGODB_URI`            | Yes         | —              | MongoDB connection URL                                                   |
| `MONGODB_URI_TEST`       | For tests   | —              | Used by integration/E2E suites; database name must end with `_test`      |
| `WEB_ORIGIN`             | Yes         | —              | Allowed CORS origin (for example `http://localhost:3000`)                |
| `TRUST_PROXY`            | No          | `false`        | Set `true` only behind a trusted reverse proxy                           |
| `JWT_ACCESS_SECRET`      | Yes         | —              | Min 32 chars                                                             |
| `JWT_REFRESH_SECRET`     | Yes         | —              | Min 32 chars; must differ from `JWT_ACCESS_SECRET`                       |
| `ACCESS_TOKEN_TTL`       | No          | `15m`          | Access JWT lifetime                                                      |
| `REFRESH_TOKEN_TTL`      | No          | `7d`           | Refresh JWT lifetime                                                     |
| `SUPERADMIN_EMAIL`       | Yes         | —              | Initial superadmin email created by `SeedService`                        |
| `SUPERADMIN_PASSWORD`    | Yes         | —              | Min 12 chars                                                             |
| `COOKIE_SECURE`          | No          | `false`/`true` | `"true"` or `"false"`; defaults to `true` in `production`                |
| `SWAGGER_ENABLED`        | No          | `true`/`false` | `"true"` or `"false"`; defaults to `false` in `production`               |
| `SMS_PROVIDER`           | No          | `disabled`     | `disabled`, `console` (`development` only), or `memory` (`test` only)    |
| `SMS_DAILY_LIMIT`        | No          | `200`          | Daily SMS cap (`>= 1`)                                                   |
| `OTP_SECRET`             | Conditional | —              | Min 32 chars; required when `SMS_PROVIDER` != `disabled`, != JWT secrets |
| `OTP_TTL`                | No          | `10m`          | OTP challenge lifetime                                                   |
| `OTP_MAX_ATTEMPTS`       | No          | `5`            | Max verification attempts per challenge                                  |
| `OTP_RESEND_COOLDOWN`    | No          | `60s`          | Minimum wait between OTP sends                                           |
| `OTP_MAX_SENDS_PER_HOUR` | No          | `5`            | Hourly OTP send limit                                                    |

### `apps/web/.env.local`

| Variable               | Required | Default | Notes                                                |
| ---------------------- | -------- | ------- | ---------------------------------------------------- |
| `NEXT_PUBLIC_API_URL`  | Yes      | —       | Public API base URL (`http://localhost:3001/api/v1`) |
| `NEXT_PUBLIC_SITE_URL` | No       | —       | Optional public site origin used for QR code URLs    |
| `API_URL`              | No       | —       | Optional server-only API base URL override           |

## Scripts

### Root (`package.json`)

| Script                    | Purpose                                                     |
| ------------------------- | ----------------------------------------------------------- |
| `pnpm dev`                | Build shared and run shared watch, API, and web             |
| `pnpm build`              | Build shared, API, and web                                  |
| `pnpm lint`               | Build shared and run ESLint                                 |
| `pnpm typecheck`          | Build shared and typecheck all packages                     |
| `pnpm test`               | Build shared and run all package tests                      |
| `pnpm test:unit`          | Build shared and run API unit tests                         |
| `pnpm format`             | Format files with Prettier                                  |
| `pnpm format:check`       | Check Prettier formatting                                   |
| `pnpm openapi:export`     | Export Swagger spec to `docs/openapi.json`                  |
| `pnpm check:openapi`      | Export and fail if `docs/openapi.json` has uncommitted diff |
| `pnpm smoke:registration` | Run `scripts/smoke/registration-flow.sh` against API        |

### Per-package scripts

| Package         | Script                                     | Purpose                                         |
| --------------- | ------------------------------------------ | ----------------------------------------------- |
| `@chowk/api`    | `pnpm --filter @chowk/api test:unit`       | Jest unit suite (no MongoDB)                    |
| `@chowk/api`    | `pnpm --filter @chowk/api test:int`        | Jest integration suite                          |
| `@chowk/api`    | `pnpm --filter @chowk/api test:e2e`        | Jest E2E and OpenAPI contract suite             |
| `@chowk/api`    | `pnpm --filter @chowk/api test:cov`        | Full Jest suite with coverage thresholds        |
| `@chowk/api`    | `pnpm --filter @chowk/api seed:demo`       | Seed or refresh the 3 demo shops and admins     |
| `@chowk/api`    | `pnpm --filter @chowk/api db:sync-indexes` | Drop obsolete indexes and sync Mongoose indexes |
| `@chowk/web`    | `pnpm --filter @chowk/web test`            | Node unit tests for web lib helpers             |
| `@chowk/web`    | `pnpm --filter @chowk/web test:responsive` | Playwright responsive device matrix             |
| `@chowk/shared` | `pnpm --filter @chowk/shared test`         | Node unit tests for constants and validators    |

## Demo accounts

- Superadmin: created on API startup from `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD` in `apps/api/.env` (never overwrites an existing password).
- Demo shop admins (created by `seed:demo`, dev password `ChowkDemoOnly-2026!`): `admin@himal-kitchen.chowk.test`, `admin@speedy-garage.chowk.test`.

## Troubleshooting

| Symptom                         | Cause                                         | Fix                                                                |
| ------------------------------- | --------------------------------------------- | ------------------------------------------------------------------ |
| Port `3000` or `3001` in use    | Existing dev server or process running        | Stop the conflicting process (`lsof -i :3000` / `:3001`) and retry |
| Startup fails on env validation | Missing `.env` / `.env.local` or short secret | Copy `.env.example` files and ensure secrets meet minimum lengths  |
| `ECONNREFUSED ...:27017`        | MongoDB container is not running              | Run `docker compose up -d mongo`                                   |
| Engine / syntax errors          | Wrong Node.js version                         | Switch to Node 24 (`nvm use` or `fnm use` matching `.nvmrc`)       |
