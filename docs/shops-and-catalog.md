# Shops and catalog

Shop profiles use `I18nText` fields, a template (`GENERAL`, `TRACKING`, `MENU_QR`), one or more business categories (`businessTypes`, with `businessType` kept in sync as the primary category), lifecycle status, optional `themeColor` (`#RRGGBB` validated against `THEME_COLOR_REGEX`), contact/location, hours, social links, and enabled languages. Shops are soft deleted. Their slug is unique among live shops and reusable after deletion.

Catalog categories are hard deleted. A category with assigned items returns `COMMON_CONFLICT`; callers must move or uncategorize those items first. Items can have no category. Each shop is limited to 100 categories and 2,000 items; bulk item creation accepts at most 200 items. Images are URLs (max 500 characters); file upload is deferred.

`pnpm --filter @chowk/api seed:demo` refuses `NODE_ENV=production`, creates missing demo shops (`ram-kirana`, `himal-kitchen`, `speedy-garage`) and refreshes their shop profiles, opening hours, contact/location/social/review fields, `picsum.photos` image URLs, categories, and items on every run without touching other shops. The dev-only password printed by the command is `ChowkDemoOnly-2026!`; do not use it outside local development.

| Method and path                                  | Permission                          | Purpose                                                 |
| ------------------------------------------------ | ----------------------------------- | ------------------------------------------------------- |
| `POST/GET /shops`, `GET/PATCH/DELETE /shops/:id` | `shops:*`                           | Platform shop management                                |
| `GET/PATCH /shop`                                | `shop-profile:read/update`          | Current shop profile                                    |
| `/shops/:shopId/categories`                      | `catalog:read/create/update/delete` | Category CRUD                                           |
| `/shops/:shopId/items`, `/items/bulk`            | `catalog:read/create/update/delete` | Item CRUD and bulk create                               |
| `GET /public/shops/:slug`                        | Public                              | Active profile and up to eight featured available items |
| `GET /public/shops/:slug/catalog`                | Public                              | Available categories and items                          |

Platform actors can manage any existing shop. Shop actors can access only the `shopId` in their authenticated user record; another shop ID returns `SHOP_NOT_FOUND`. Public responses are restricted to shop profile fields and catalog fields, exclude database timestamps and tenant IDs, and are available only for active, non-deleted shops.
