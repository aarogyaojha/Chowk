# Admin UI

## Routes

| Route                    | Access                     | Purpose                                                                                |
| ------------------------ | -------------------------- | -------------------------------------------------------------------------------------- |
| `/login`                 | Public                     | Email/phone + password sign-in (`POST /auth/login`)                                    |
| `/superadmin`            | Platform (`shopId: null`)  | Shop totals, pending user count, quick links                                           |
| `/superadmin/shops`      | `shops:read`               | Search, filter, paginate, view site, open shop detail                                  |
| `/superadmin/shops/new`  | `shops:create`             | Template chooser, slug validation, optional shop admin                                 |
| `/superadmin/shops/[id]` | `shops:read/update`        | Tabs: Basic, Content, Contact & Location, Hours, Social & Images, Catalog, Danger zone |
| `/admin`                 | Shop (`shopId !== null`)   | Shop status, copyable public URL, quick links                                          |
| `/admin/profile`         | `shop-profile:read/update` | Edit profile fields allowed by `PATCH /shop`                                           |
| `/admin/catalog`         | `catalog:read`             | Shared `CatalogEditor` for the authenticated shop                                      |

## Auth and data client

- `apps/web/src/lib/auth-context.tsx` stores the access token in memory, silently refreshes via `POST /auth/refresh` (`credentials: "include"`) on load, retries once on `AUTH_TOKEN_EXPIRED`, and clears session + React Query cache on `POST /auth/logout`.
- `AdminShell` (`apps/web/src/components/admin/admin-shell.tsx`) guards `/admin` and `/superadmin` layouts using `user.shopId` and `effectivePermissions`, redirecting wrong-area or unauthenticated users and filtering navigation links by permission.
- Data fetching and mutations use `@tanstack/react-query` (`apps/web/src/lib/providers.tsx`).
