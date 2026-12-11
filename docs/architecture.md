# Chowk architecture

## Overview

| Concern        | Design                                                                                |
| -------------- | ------------------------------------------------------------------------------------- |
| Sites          | `/{slug}` resolves a shop and renders its template (`GENERAL`, `TRACKING`, `MENU_QR`) |
| Tenant storage | Shared MongoDB database; every tenant document has `shopId`                           |
| Roles          | `superadmin` manages shops/sites; `shop_admin` manages its own shop                   |
| Templates      | `GENERAL`, `TRACKING`, `MENU_QR`; see [templates](templates.md)                       |
| Ads            | `AdSlot` fetches up to 3 active cross-promoted ads from `/public/shops/:slug/ads`     |

## API modules (`apps/api/src/app.module.ts`)

| Module              | Responsibility                                                                                        |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| `DatabaseModule`    | Mongoose connection and index sync helpers                                                            |
| `AuthModule`        | Login, refresh tokens, registration, OTP phone verification                                           |
| `UsersModule`       | User CRUD, pending approval/rejection, permission overrides                                           |
| `RolesModule`       | System and custom role management                                                                     |
| `PermissionsModule` | Permission catalog listing                                                                            |
| `SettingsModule`    | Platform switches (`selfRegistration`, `phone`, `sms`)                                                |
| `ShopsModule`       | Platform shop CRUD, shop profile, catalog CRUD, public read APIs                                      |
| `AdsModule`         | Advertisement CRUD (`/ads`) and public shop ads (`/public/shops/:slug/ads`)                           |
| `TrackingModule`    | Tracking workflows, jobs (`/shops/:shopId/tracking`), and public lookup (`/public/shops/:slug/track`) |
| `AuditModule`       | Security and mutation audit logging                                                                   |
| `SeedModule`        | Startup seeding of system roles, settings, and superadmin                                             |
| `HealthModule`      | `/api/v1/health` readiness check                                                                      |

## Request flow

```mermaid
flowchart LR
  Visitor[Browser: /slug] --> Web[Next.js Server Components]
  Web -->|Server fetch revalidate 30s| PublicAPI[NestJS /api/v1/public/shops/:slug]
  Admin[Admin Client] -->|Bearer JWT| ProtectedAPI[NestJS Protected API]
  PublicAPI -->|active + non-deleted shopId| Mongo[(MongoDB)]
  ProtectedAPI -->|token shopId-scoped query| Mongo
```

- **Public site flow**: Next.js server components validate the slug with `validateSlug`, fetch `/public/shops/:slug` (and `/catalog`) via `apps/web/src/lib/public-api.ts` using `API_URL` or `NEXT_PUBLIC_API_URL` with `next: { revalidate: 30 }`, map `SHOP_NOT_FOUND` to `notFound()`, and resolve language from `?lang=en|ne` against `enabledLanguages`.
- **Auth & admin UI flow**: `/login` posts credentials with `credentials: "include"`, keeps the access token in memory (`AuthProvider` in `apps/web/src/lib/auth-context.tsx`), silently refreshes on load via `POST /auth/refresh` (`httpOnly` cookie), and retries once on `AUTH_TOKEN_EXPIRED`. `AdminShell` guards `/superadmin` (`shopId === null`) and `/admin` (`shopId !== null`) using `GET /auth/me` permissions. `POST /auth/login` issues a short-lived access JWT and an `httpOnly` refresh cookie (`JWT_ACCESS_SECRET` / `JWT_REFRESH_SECRET`, `HS256`). Global `ThrottlerGuard`, `JwtAuthGuard`, and `PermissionsGuard` enforce rate limits, auth, and permissions unless marked `@Public()`.
- **Multi-tenancy rules**: Every tenant query is scoped by `shopId`. For shop-scoped actors, `shopId` always comes from the authenticated token/user record (never from request params or body); accessing another shop returns `SHOP_NOT_FOUND`. Public endpoints return whitelisted DTOs only for active, non-deleted shops.
