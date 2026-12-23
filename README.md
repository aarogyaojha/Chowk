# Chowk

[![CI](https://github.com/aarogyaojha/Chowk/actions/workflows/ci.yml/badge.svg)](https://github.com/aarogyaojha/Chowk/actions/workflows/ci.yml)

A multi-tenant website builder for local businesses such as stores, restaurants and repair shops. Each shop gets its own site at `/{slug}`, with English and Nepali support. Superadmins create shops from templates, and shop admins manage their own content.

<!-- Add 2 or 3 screenshots in docs/screenshots and link them here:
![Shop page](docs/screenshots/shop.png)
-->
<p>
  <img src="docs/screenshots/1.png" alt="Shop page" width="32%" />
  <img src="docs/screenshots/2.png" alt="Admin dashboard" width="32%" />
  <img src="docs/screenshots/3.png" alt="Job tracking page" width="32%" />
</p>

## Templates

| Template   | Purpose                                                          |
| ---------- | ---------------------------------------------------------------- |
| `GENERAL`  | Shop listing with details and catalog, managed by a superadmin   |
| `TRACKING` | Job tracking workflow with public lookup by code or phone number |
| `MENU_QR`  | View-only menu for restaurants (QR table codes not enabled yet)  |

See [templates](docs/templates.md) and [public web site](docs/web-public-site.md).

## Features

- **Authentication and RBAC:** short-lived JWT access tokens, rotating httpOnly refresh cookies, roles with per-user permission overrides, and an audit log.
- **Multi-tenancy:** shared MongoDB database with tenant-scoped data. A shop admin's tenant comes only from their verified token, never from request parameters.
- **Shops and catalog:** shop onboarding, bilingual profiles, opening hours, categories and items.
- **Public site:** mobile-first Next.js pages for `/{slug}`, `/{slug}/catalog` and `/{slug}/track`, with an English/Nepali toggle, theme colors and light/dark mode.
- **Job tracking:** local workflows, plus an optional integration with [TrackIt](https://github.com/aarogyaojha/TrackIt). Third-party API keys are encrypted at rest (AES-256-GCM) and requests are rate limited.
- **Platform settings:** runtime switches and self-registration with superadmin approval.
- **Cross-promoted ads:** ads are filtered by each shop's business types.
- **API docs:** Swagger UI at `/docs` and an exported `docs/openapi.json`.
- **Quality:** Jest and Supertest for the API, Playwright for responsive layouts, and GitHub Actions CI with CodeQL.

## Stack

| Area    | Technology                                               |
| ------- | -------------------------------------------------------- |
| Web     | Next.js, React, Tailwind CSS, TanStack Query             |
| API     | NestJS, Mongoose, MongoDB, Swagger                       |
| Shared  | TypeScript package (`@chowk/shared`) for types, enums    |
| Tooling | pnpm workspaces, ESLint, Prettier, Husky, Docker Compose |

## Project layout

```text
apps/
  api/        NestJS API, Mongoose schemas, seed scripts, Jest suites
  web/        Next.js public shop pages and admin / superadmin UI
packages/
  shared/     Shared types, constants, error codes, validators
docs/         Architecture, API standards, specs and ADRs
scripts/      Workspace typecheck and smoke scripts
```

## Quick start

Requires Node.js 24, pnpm (via corepack) and Docker.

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
- API: `http://localhost:3001/api/v1`
- Swagger: `http://localhost:3001/docs`

Set `SUPERADMIN_EMAIL` and `SUPERADMIN_PASSWORD` in `apps/api/.env` to create the first superadmin.

## Demo shops

The seed script creates fictional shops for local testing only.

| Demo shop     | Template   | URL                                   | Admin email                      |
| ------------- | ---------- | ------------------------------------- | -------------------------------- |
| Ram's Kirana  | `GENERAL`  | `http://localhost:3000/ram-kirana`    | none (superadmin-managed)        |
| Himal Kitchen | `MENU_QR`  | `http://localhost:3000/himal-kitchen` | `admin@himal-kitchen.chowk.test` |
| Speedy Garage | `TRACKING` | `http://localhost:3000/speedy-garage` | `admin@speedy-garage.chowk.test` |

Demo admin password (development only): `ChowkDemoOnly-2026!`

## Status

Chowk is under active development.

Working: authentication, RBAC, shop and catalog management, public pages, job tracking, ads and API docs.

Not done yet: a real SMS provider (only an abstraction with console and test drivers), image uploads (image URLs only), QR table codes for `MENU_QR`, email verification and password reset, and a deployed demo.

See the [deferred backlog](docs/backlog.md) for details.

## Docs

- [Getting started](docs/getting-started.md)
- [Architecture](docs/architecture.md)
- [Auth and RBAC](docs/auth-rbac.md)
- [Templates](docs/templates.md)
- [Shops and catalog](docs/shops-and-catalog.md)
- [API standards](docs/api-standards.md) and [error codes](docs/error-codes.md)
- [Platform settings](docs/platform-settings.md) and [SMS and OTP](docs/sms-and-otp.md)
- [Testing](docs/testing.md)
- [ADRs](docs/adr/README.md)
- [Contributing](CONTRIBUTING.md)
