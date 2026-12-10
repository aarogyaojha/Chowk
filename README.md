# Chowk

Multi-tenant site builder for shops at `saas.com/{slug}`. Superadmins create sites from three templates; shop admins manage eligible shop content.

## Templates

- `GENERAL` — static shop listing managed by a superadmin.
- `TRACKING` — job tracking and shop workflow.
- `MENU_QR` — view-only menu with table QR codes.

See [template behavior](docs/templates.md).

## Stack

| Area    | Technology                         |
| ------- | ---------------------------------- |
| Web     | Next.js                            |
| API     | NestJS, Mongoose, MongoDB          |
| Shared  | TypeScript package                 |
| Tooling | pnpm, TypeScript, ESLint, Prettier |

Workspace packages use the `@chowk/*` scope.

## Layout

```text
apps/web/       Next.js site
apps/api/       NestJS API
packages/shared (@chowk/shared) Shared contracts and constants
docs/           Architecture and engineering standards
```

## Docs

- [Getting started](docs/getting-started.md)
- [Responsive standard](docs/responsive.md)
- [Architecture](docs/architecture.md)
- [Conventions](docs/conventions.md)
- [API standards](docs/api-standards.md), [API docs](docs/api-docs.md), and [error codes](docs/error-codes.md)
- [Auth & RBAC](docs/auth-rbac.md)
- [Testing](docs/testing.md)
- [Templates](docs/templates.md)
- [Shops and catalog](docs/shops-and-catalog.md)
- [Deferred backlog](docs/backlog.md)
- [ADRs](docs/adr/README.md)
- [Contributing](CONTRIBUTING.md)
