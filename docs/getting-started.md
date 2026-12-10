# Chowk getting started

Prerequisites: Node 24 (see `.nvmrc`), Corepack, Git, and Docker Compose.

```sh
corepack enable
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
docker compose up -d mongo
pnpm dev
```

The web app runs at `http://localhost:3000`; the API runs at `http://localhost:3001/api/v1`. Run `pnpm build`, `pnpm lint`, `pnpm typecheck`, and `pnpm test` to verify the workspace. Each of these root scripts (and `pnpm dev`) runs `pnpm build:shared` first so `@chowk/shared/dist` is up to date on a fresh clone; `pnpm dev` also watches `@chowk/shared` (`tsup --watch`) alongside `api` and `web`. Run `pnpm --filter web test:responsive` for the device matrix.

Set `TRUST_PROXY=true` in `apps/api/.env` only when the API is behind a trusted reverse proxy. It defaults to `false`. The web dev server and production build both use Next.js webpack.

### Auth environment variables and seeding

`apps/api/.env` requires `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` (at least 32 characters each, and distinct), `ACCESS_TOKEN_TTL` (default `15m`), `REFRESH_TOKEN_TTL` (default `7d`), `SUPERADMIN_EMAIL`, `SUPERADMIN_PASSWORD` (at least 12 characters), `COOKIE_SECURE` (defaults to `true` in `production`), and `MONGODB_URI_TEST` for E2E tests (provided by `apps/api/.env.test` for local `pnpm test` runs; the database name must end with `_test`). On startup, `SeedService` idempotently ensures the `superadmin` and `shop_admin` system roles and creates the initial superadmin user from `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` if no active superadmin exists (never overwriting an existing password).

### SMS and OTP environment variables

- `SMS_PROVIDER` (`disabled` | `console` | `memory`, default `disabled`). Set `SMS_PROVIDER=console` in `apps/api/.env` (`NODE_ENV=development`) to test OTPs locally; the 6-digit code appears in the API terminal with a `[DEV ONLY]` marker.
- `OTP_SECRET` (min 32 chars, required when `SMS_PROVIDER` is not `disabled`, must differ from `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`).
- `SMS_DAILY_LIMIT` (default `200`), `OTP_TTL` (default `10m`), `OTP_MAX_ATTEMPTS` (default `5`), `OTP_RESEND_COOLDOWN` (default `60s`), `OTP_MAX_SENDS_PER_HOUR` (default `5`).

### Syncing database indexes

When upgrading an existing database across releases that change schema indexes (such as v0.4.1 partial unique indexes on `users`), run:

```sh
pnpm --filter @chowk/api db:sync-indexes
```

This drops obsolete indexes and creates any new indexes defined by the Mongoose schemas.
