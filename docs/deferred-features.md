# Deferred Features

`MENU_QR` and `TRACKING` shops currently render as **details-only** sites (header, hero, what we do, story, contact, location, opening hours, social links, Google review link, ads, and footer). Their underlying API routes, models, tests, and demo data remain dormant in the repository behind `TEMPLATE_FEATURES` in `@chowk/shared`.

## Menu and QR (MENU_QR)

- **Intended behavior**: Admin-managed menu categories and items; view-only public menu (no cart or online ordering); booking by phone call; per-table QR codes opening `/{slug}/catalog?table=N` with a `Table N` badge.
- **What already exists**:
  - API: `ShopsModule` catalog CRUD (`/shops/:shopId/categories`, `/shops/:shopId/items`) and public catalog endpoint (`/public/shops/:slug/catalog`).
  - Web: `CatalogEditor`, `QrGenerator`, `CatalogView`, `/[slug]/catalog`, `/admin/catalog`, and `/admin/qr`.
  - Demo data & tests: `himal-kitchen` demo shop and menu items in `seed:demo`; catalog/QR unit and e2e tests.
- **How to re-enable**: Flip `MENU_QR` in `TEMPLATE_FEATURES` (`packages/shared/src/constants/index.ts`) to `{ catalog: true, tracking: false, qr: true }`. All `templateHas(templateType, "catalog")` and `templateHas(templateType, "qr")` gates in `apps/web` (`ShopHome`, `/[slug]/catalog`, `AdminLayout`, `/admin/catalog`, `/admin/qr`, `ShopProfileEditor`) will automatically activate.

## Tracking (TRACKING)

- **Intended behavior**: Customer lookup by mobile number or tracking code (`/{slug}/track`), per-shop customizable workflow, status history, shareable link and QR per ticket at `/{slug}/t/{token}`, price and bill note shown only when `COMPLETED`, no customer name or phone on public pages, and `10/min` IP throttling with `Cache-Control: no-store`.
- **What already exists**:
  - API: `TrackingModule` (`/shops/:shopId/tracking/*`, `/public/shops/:slug/track`), `TrackingService`, and `seed:demo` jobs for `speedy-garage`.
  - Web: `TrackingManager`, `TrackView`, `/[slug]/track`, `/admin/tracking`, `/admin/tracking/workflow`, and the `Tracking` tab in `ShopProfileEditor`.
- **How to re-enable**: Flip `TRACKING` in `TEMPLATE_FEATURES` (`packages/shared/src/constants/index.ts`) to `{ catalog: false, tracking: true, qr: false }`.
- **TrackIt port plan**: Replace the simple tracking module with the workflow and ticket logic from `aarogyaojha/TrackIt` (NestJS + MongoDB):
  - **Port**: workflow/status model (`INITIAL`, `IN_PROGRESS`, `READY`, `COMPLETED`, `CANCELLED` categories, customer-facing labels), ticket model and status history, public link token (`/{slug}/t/{token}`) and manual-code lookup, ticket code and token generation, and adapted unit/e2e tests.
  - **Skip**: auth, organizations/registration, subscription plans/limits, email notifications, superadmin portal, and shadcn UI code.
