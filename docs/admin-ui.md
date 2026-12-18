# Admin UI

## Routes

| Route                      | Access                         | Purpose                                                                                |
| -------------------------- | ------------------------------ | -------------------------------------------------------------------------------------- |
| `/login`                   | Public                         | Email/phone + password sign-in (`POST /auth/login`); links to `/register` when enabled |
| `/register`                | Public                         | Self-registration form (`POST /auth/register`) when `selfRegistrationEnabled`          |
| `/superadmin`              | Platform (`shopId: null`)      | Shop totals, pending user count, quick links                                           |
| `/superadmin/shops`        | `shops:read`                   | Search, filter, paginate, view site, open shop detail                                  |
| `/superadmin/shops/new`    | `shops:create`                 | Template chooser, slug validation, optional shop admin                                 |
| `/superadmin/shops/[id]`   | `shops:read/update`            | Tabs: Basic, Content, Contact & Location, Hours, Social & Images, Catalog, Danger zone |
| `/superadmin/users`        | `users:read`                   | All/Pending tabs, approve/reject, create/edit, roles & permission overrides, delete    |
| `/superadmin/roles`        | `roles:read`                   | Locked system roles; custom role CRUD with scoped permission matrix                    |
| `/superadmin/ads`          | `ads:read`                     | Cross-promotion ad CRUD, schedule, business type, active toggle                        |
| `/superadmin/settings`     | `settings:read`                | Platform switches (`selfRegistration`, `phone`, `sms`, `phone.verificationRequired`)   |
| `/admin`                   | Shop (`shopId !== null`)       | Shop status, copyable public URL, quick links                                          |
| `/admin/profile`           | `shop-profile:read/update`     | Edit profile fields allowed by `PATCH /shop`                                           |
| `/admin/catalog`           | `catalog:read`                 | Shared `CatalogEditor` for the authenticated shop                                      |
| `/admin/tracking`          | `tracking:read` (`TRACKING`)   | Jobs table, create/advance/cancel/delete jobs, billing & public link copy              |
| `/admin/tracking/workflow` | `tracking:update` (`TRACKING`) | Edit, reorder, add, or remove workflow steps                                           |
| `/admin/qr`                | `MENU_QR` shop                 | Generate, download PNG, and print table QR codes (`1`–`100` tables + home)             |

## Auth and data client

- `apps/web/src/lib/auth-context.tsx` stores the access token in memory, silently refreshes via `POST /auth/refresh` (`credentials: "include"`) on load, retries once on `AUTH_TOKEN_EXPIRED`, and clears session + React Query cache on `POST /auth/logout`.
- `AdminShell` (`apps/web/src/components/admin/admin-shell.tsx`) guards `/admin` and `/superadmin` layouts using `user.shopId` and `effectivePermissions`, redirecting wrong-area or unauthenticated users and filtering navigation links by permission.
- Data fetching and mutations use `@tanstack/react-query` (`apps/web/src/lib/providers.tsx`).

## Template feature gating

- `AdminLayout`, `AdminPage`, `ShopProfileEditor`, `/admin/catalog`, `/admin/tracking`, and `/admin/qr` gate catalog, tracking, and QR UI via `templateHas(templateType, feature)` (see `docs/deferred-features.md`).
- `ShopProfileEditor` ("Social & Images" tab) includes a brand colour picker (`SHOP_THEME_PRESETS`, `<input type="color">`, hex input, and template-default reset) for `themeColor`, and `AdminShell` includes `ThemeToggle` for light/dark mode.
- Superadmin shop creation (`/superadmin/shops/new`) and editing (`Basic` tab) support selecting multiple shop categories (`businessTypes`); `GET /public/shops/:slug/ads` excludes ads matching any of the shop's categories.
