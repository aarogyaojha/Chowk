# Public web site

## Routes

| Route                                                                          | Access / condition                    | Purpose                                                       |
| ------------------------------------------------------------------------------ | ------------------------------------- | ------------------------------------------------------------- |
| `/`, `/web`, `/track`, `/book`, `/menu`, `/how-it-works`, `/about`, `/contact` | Public static marketing pages         | Qevyra company website (`apps/web/src/app/(marketing)/`)      |
| `/sitemap.xml`, `/robots.txt`                                                  | Public static metadata routes         | Search engine sitemap and crawler rules                       |
| `/[slug]`                                                                      | Active, non-deleted shop              | Config-driven shop home page (`ShopHome`)                     |
| `/[slug]/catalog`                                                              | Active, non-deleted shop              | Category-anchored items/menu/services (`CatalogView`)         |
| `/[slug]/track`                                                                | `TRACKING` template only (else `404`) | Live tracking lookup by tracking code or mobile (`TrackView`) |

Invalid or reserved slugs fail `validateSlug` before fetching and return `404`. `SHOP_NOT_FOUND` from the API calls `notFound()`.

## Section matrix per template

| Section / element   | `GENERAL`                                                     | `TRACKING`                                     | `MENU_QR`                                                         |
| ------------------- | ------------------------------------------------------------- | ---------------------------------------------- | ----------------------------------------------------------------- |
| Header WhatsApp     | No                                                            | Yes                                            | No                                                                |
| Hero                | Yes                                                           | Yes                                            | Yes                                                               |
| What we do          | Yes                                                           | No                                             | Yes                                                               |
| Story               | Yes                                                           | Yes                                            | Yes                                                               |
| Featured / examples | Yes ("Featured Items" / "View items")                         | Yes ("Popular Services" / "View all services") | Yes ("Popular Dishes" / "View menu")                              |
| Track your service  | No                                                            | Yes (links to `/track`)                        | No                                                                |
| Call to book        | No                                                            | Yes                                            | Yes                                                               |
| Footer              | Full (OSM iframe map, contact, hours, Google review, socials) | Compact (copyright, Powered by Chowk)          | Opening hours + copyright                                         |
| Catalog banner      | —                                                             | —                                              | "Viewing menu only, call to book" + `Table N` chip for `?table=N` |

Empty sections and buttons with missing contact/location data are hidden. `AdSlot` fetches `GET /public/shops/:slug/ads` on shop home and catalog pages and renders up to 3 ads labeled `"Ad"` (`rel="sponsored noopener"`), or nothing when none match.

## Language handling

- Query param `?lang=en|ne` selects the active language only if included in `shop.enabledLanguages`.
- Otherwise `resolveLanguage` falls back to `shop.defaultLanguage`, then `enabledLanguages[0]`, then `"en"`.
- `localized(text, lang)` falls back per field to `fallbackLang` (`"en"`).
- `Noto Sans Devanagari` is loaded via `next/font/google` in `apps/web/src/app/layout.tsx`.

## Helpers (`apps/web/src/lib/`)

| File              | Exports                                                                                                                                                                      |
| ----------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `public-api.ts`   | `getPublicShop(slug)`, `getPublicCatalog(slug)` (server fetch, `revalidate: 30`)                                                                                             |
| `shop-helpers.ts` | `resolveLanguage`, `localized`, `telHref`, `whatsappHref`, `mapHref`, `websiteHref`, `formatPrice`, `isOpenNow` (`Asia/Kathmandu`, overnight ranges), `groupItemsByCategory` |

## Known limitations

- Tracking lookup on `/[slug]/track` is UI-only with a disabled submit button until the tracking API exists.
- Images use plain `<img loading="lazy">` in aspect-ratio boxes rather than `next/image` (arbitrary external URLs are allowed in shop profiles).
- Public server fetches share the Next.js server IP against the API's 120 req/min public throttle and use time-based `revalidate: 30` without on-demand tag revalidation yet.

## Template feature gating

- `ShopHome`, `/[slug]/catalog`, and `/[slug]/track` check `templateHas(shop.templateType, feature)`. When off, `/[slug]/catalog` and `/[slug]/track` return `notFound()`.
- For `GENERAL` shops with no `featuredItems`, `ShopHome` falls back to the first 6 available catalog items.

## Theming and dark mode

- Each shop can set an optional 6-digit hex `themeColor` (falling back to the template's default accent in `globals.css`); `buildShopThemeStyle` (`apps/web/src/lib/theme.ts`) derives `--accent` and `--accent-contrast` inline, and CSS `color-mix` derives `--accent-hover`, `--accent-soft`, and `--accent-ink` for both light and dark modes.
- `ThemeProvider` (`apps/web/src/lib/theme-context.tsx`) and `ThemeToggle` (`apps/web/src/components/ui/theme-toggle.tsx`) manage `.dark` on `<html>` with `localStorage` (`chowk-theme`) persistence and system-preference fallback.
