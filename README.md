# Chowk

Multi-tenant site builder for shops at `/{slug}`. Superadmins create sites from three templates; shop admins manage eligible shop content.

## Templates

| Template   | Purpose                                                                  |
| ---------- | ------------------------------------------------------------------------ |
| `GENERAL`  | Static shop listing managed by a superadmin                              |
| `TRACKING` | Job tracking workflow, public lookup, and optional billing on completion |
| `MENU_QR`  | View-only menu with `?table=N` QR support and printable table QR codes   |

See [templates](docs/templates.md) and [public web site](docs/web-public-site.md).

## Current features

- **Auth & RBAC**: JWT access/refresh cookies, role and per-user permission overrides, audit log.
- **Settings & registration**: Database-backed platform switches, self-registration with superadmin approval/rejection.
- **SMS & phone verification**: `SmsProvider` abstraction and OTP phone verification behind `sms.enabled` and `phone.verificationRequired` switches.
- **Shops & catalog**: Platform shop onboarding, shop profiles, tenant-scoped categories and items, and whitelisted public read APIs.
- **Public web site**: Mobile-first Next.js pages for `/{slug}`, `/{slug}/catalog`, and `/{slug}/track` with `en`/`ne` language toggle.
- **Admin & Superadmin UI**: `/login`, `/superadmin` shop management, `/admin` shop profile & catalog editor (`@tanstack/react-query`, in-memory JWT + refresh cookie).
- **API docs**: Swagger UI at `/docs` and exported `docs/openapi.json`.

## Stack

| Area    | Technology                         |
| ------- | ---------------------------------- |
| Web     | Next.js, Tailwind CSS              |
| API     | NestJS, Mongoose, MongoDB, Swagger |
| Shared  | TypeScript (`@chowk/shared`)       |
| Tooling | pnpm, TypeScript, ESLint, Prettier |

## Layout

```text
apps/
  api/              NestJS API, Mongoose schemas, seed scripts, Jest suites
  web/              Next.js public shop pages and admin/superadmin placeholders
packages/
  shared/           @chowk/shared types, constants, enums, error codes, validators
docs/               Architecture, API standards, specs, ADRs, and guides
scripts/            Workspace typecheck and smoke scripts
```

## Quick start

```sh
corepack enable
pnpm install
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
docker compose up -d mongo
pnpm --filter @chowk/api seed:demo
pnpm dev
```

- Web: `http://localhost:3000`
- API: `http://localhost:3001/api/v1` (Swagger: `http://localhost:3001/docs`)

## Demo URLs and logins

| Demo shop     | Template   | Public URL                            | Admin email                      |
| ------------- | ---------- | ------------------------------------- | -------------------------------- |
| Ram's Kirana  | `GENERAL`  | `http://localhost:3000/ram-kirana`    | — (superadmin-managed)           |
| Himal Kitchen | `MENU_QR`  | `http://localhost:3000/himal-kitchen` | `admin@himal-kitchen.chowk.test` |
| Speedy Garage | `TRACKING` | `http://localhost:3000/speedy-garage` | `admin@speedy-garage.chowk.test` |

- Demo shop admin password (dev only): `ChowkDemoOnly-2026!`
- Initial superadmin: configured via `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` in `apps/api/.env` (for example `superadmin@chowk.local` / `ChowkAdmin-2026!` if set to match local dev credentials; `.env.example` defaults to `admin@chowk.local`).

## Docs

- [Getting started](docs/getting-started.md)
- [Public web site](docs/web-public-site.md)
- [Admin UI](docs/admin-ui.md)
- [Responsive standard](docs/responsive.md)
- [Architecture](docs/architecture.md)
- [Conventions](docs/conventions.md)
- [API standards](docs/api-standards.md), [API docs](docs/api-docs.md), and [error codes](docs/error-codes.md)
- [Auth & RBAC](docs/auth-rbac.md)
- [Platform settings](docs/platform-settings.md) and [SMS & OTP](docs/sms-and-otp.md)
- [Testing](docs/testing.md)
- [Templates](docs/templates.md)
- [Shops and catalog](docs/shops-and-catalog.md)
- [Deferred backlog](docs/backlog.md)
- [ADRs](docs/adr/README.md)
- [Contributing](CONTRIBUTING.md)

## Current template behavior

- `GENERAL` shops show full shop details and catalog (falling back to the first 6 available items when no featured items are set).
- `MENU_QR` and `TRACKING` shops currently render as details-only sites behind `TEMPLATE_FEATURES` in `@chowk/shared` (see `docs/deferred-features.md`).
