# General Store Redesign & Template Console — Tasks (`TASKS.md`)

Ordered by user impact (hardest/foundational schema, org-color derivation, seed, and scoped token work first). Complete **one task at a time**, track with `[x]`, and review in the browser at `360px` and desktop (`1280px`), in both light/dark themes and `en`/`ne` languages before moving to the next task.

---

## Phase 1: Data Model, Shared Contracts & Seed Data

- [x] **1. Add additive General Store schema & DTO fields (`@chowk/shared` + `@chowk/api`)**
  - Add `unit?: Record<string, string>` to `CatalogItem` schema, DTOs, `PublicCatalogItem`, and `PublicFeaturedItem`.
  - Add additive structured fields on `Shop` schema, `CreateShopDto`/`UpdateShopDto`, and `PublicShopDto`:
    - `whatWeDoSection`: `{ visible: boolean; heading?: I18nText; body?: I18nText; examples: Array<{ visible: boolean; icon?: string; imageUrl?: string; title: I18nText; subtitle: I18nText; categoryId?: string; sortOrder: number }> }` (max 3 examples).
    - `ourStorySection`: `{ visible: boolean; heading?: I18nText; body?: I18nText; imageUrl?: string; buttonLabel?: I18nText }`.
  - Ensure all new fields are optional with safe defaults/fallbacks to existing `whatWeDo` and `story` fields so existing shops need **zero manual edits or backfill** and `MENU_QR` / `TRACKING` templates are unaffected.
  - Add Swagger decorators and regenerate `docs/openapi.json` (`pnpm openapi:export`).
  - Add unit tests for new DTO validation & `ShopsService` mapping.

- [x] **2. Update `seed:demo` for `ram-kirana` with realistic General Store data**
  - Remove all `picsum.photos` random placeholder URLs from `ram-kirana` (logo, hero, and all items — including the beach photo under Snacks) so neutral category icon tiles render cleanly; keep `himal-kitchen` and `speedy-garage` untouched.
  - Fix categories and item assignments (e.g., `Salt` in `Staples`, not `Snacks`).
  - Add realistic bilingual units (`1 kg`, `5 kg`, `1 L`, `500 g`, `1 pack`, `12 pcs`, `1 bar`) and concise item names/prices without generic filler descriptions.
  - Seed default `whatWeDoSection` (3 examples: Daily staples, Snacks and drinks, Household needs, linked to their categories) and `ourStorySection` for `ram-kirana`.

---

## Phase 2: Brand Tokens, Org-Color Derivation & Scoped UI Foundation

- [x] **3. Verify & harden org-color derivation (`theme.ts`) + `GENERAL` tokens**
  - Ensure `apps/web/src/lib/theme.ts` derives `primary`, `primaryHover`, `primaryForeground`, `primaryText`, `accentSurface`, and `ring` for both light and dark modes with WCAG AA (`>= 4.5:1`) contrast—including `primaryText` against both `--background`/`--card` and `--accent-surface`.
  - Add unit tests in `apps/web/src/lib/theme.test.ts` covering Violet (`#6D28D9`), Pale Yellow (`#FEF08A`), Dark Green (`#14532D`), and Red (`#DC2626`).
  - Confirm `GENERAL` uses `Plus Jakarta Sans` (600 headings), `Inter` (body), `Noto Sans Devanagari` (Nepali), Qevyra light/dark fixed tokens, section padding (`24px` mobile / `32px` desktop), `16px` mobile side padding, and `prefers-reduced-motion` rules without affecting `MENU_QR` or `TRACKING`.

- [x] **4. Install missing shadcn/ui utilities & add General Store component variants**
  - Add `clsx`, `tailwind-merge`, `class-variance-authority`, and needed Radix primitives (`@radix-ui/react-toggle-group`, `@radix-ui/react-separator`, etc.) via shadcn CLI / `pnpm`.
  - Add `Separator`, `Skeleton`, and `ToggleGroup` in `apps/web/src/components/ui/`.
  - Add `gs-*` variants to `Button` (pill), `Card` (`16px` / `rounded-2xl`, flat `1px` border), `Badge` (pill, org-derived tag & fixed open/closed status), `Input`/`Textarea` (`10px` / `rounded-[10px]`), and `Switch` (`44px` tap area) without altering `MENU_QR`, `TRACKING`, or marketing pages.

---

## Phase 3: Public General Store Pages (`/ram-kirana` & `/ram-kirana/catalog`)

- [x] **5. Compact Header & Mobile Sticky Bottom Bar (`GENERAL` variant)**
  - Create `GeneralStoreHeader`: uploaded logo or first-letter mark on org primary color (+ favicon), shop name linking home (`/[slug]?lang=...`), **one** language button, **one** theme button, plus **Call** and **Directions** on desktop (`md+`).
  - Add `MobileStickyActionBar` (`< md`) with 44px+ buttons for **Call**, **WhatsApp** (Simple Icons), and **Directions**; apply `pb-20 md:pb-0` on the outer page wrapper below `ShopFooter`.
  - Add Lucide + Simple Icons to `GENERAL` footer/contact links, plus neutral route `loading.tsx` skeletons and `GeneralStoreHomeSkeleton` / `GeneralStoreCatalogSkeleton`.
  - Leave `MENU_QR` and `TRACKING` headers/footers/loaders untouched.

- [x] **6. Hero with `Asia/Kathmandu` Next-Opening/Closing Status (`GENERAL` variant)**
  - Add `getHoursStatusSummary(hours, lang, now)` in `apps/web/src/lib/shop-helpers.ts` (with unit tests) returning open/closed state, today's closing time when open, or next opening time (naming the day if not today, e.g., `"Closed · Opens Sun 7:00 AM"`).
  - Create `GeneralStoreHero`: shop name (`h1`), 1-line tagline, open/closed status badge + next time, address, and real shop photo (or neutral fallback). No gradient hero, and no duplicate Call/Directions buttons in the hero.

- [x] **7. Home Section Order, Category Shortcuts & 2/4-Col Product Cards**
  - Implement `GENERAL` home order: Hero -> Category shortcuts -> Featured items -> What we do -> Our story -> Footer.
  - Create `GeneralStoreItemCard`: 2 cols mobile (`360px`), 4 cols desktop; image or neutral category icon tile (no random placeholders), name, unit, price in `--primary-text`, hide missing/generic descriptions, org-tinted tag pill only when set.

- [x] **8. "What We Do" & "Our Story" Two-Column Sections**
  - Create `WhatWeDoSection`: 2-col desktop / stacked mobile; heading + short text on left, up to 3 examples (icon or photo, title, 1-line, linked to `/[slug]/catalog#cat-...` only when a category is linked) on right. Respect `visible` flags.
  - Create `OurStorySection`: 2-col desktop / stacked mobile; heading + story on left, shop/owner photo + "View items" pill button on right; fallback to up to 3 item thumbnails (or neutral icon tiles) above the button when no photo is set.

- [x] **9. Catalog Search & Sticky Scroll-Spy Category Chips (`GENERAL` variant)**
  - Create `GeneralStoreCatalogView`: live client search box (`en`/`ne`), sticky pill category chips with active state updated on scroll (`IntersectionObserver`), tighter section gaps (`py-4 sm:py-6`), and 2-col mobile / 4-col desktop grid.

- [ ] **10. Compact Ads & General Store Footer**
  - Replace random ad images in the demo data with neutral tiles and update `AdSlot` for `GENERAL` to render compact horizontal rows under **"Nearby businesses (Ad)"**, visually distinct from product cards.
  - Update `ShopFooter` for `GENERAL`: map, contacts, opening hours with **today highlighted** (`--accent-surface` / `--primary-text`), socials, and **"Powered by Qevyra"**.

---

## Phase 4: Template Console Updates (`/admin` & `/superadmin/shops`)

- [ ] **11. General Store Profile Editor Enhancements + Live Preview**
  - Add General Store section in `ShopProfileEditor` (shown when `templateType === "GENERAL"`):
    - Hero 1-line tagline (EN/NE) & hero photo URL (with URL/length validation).
    - Primary color picker with live WCAG AA contrast check, adjustment warning, and Light/Dark preview.
    - "What we do": show/hide toggle, EN/NE heading & text, and up to 3 examples (icon or photo URL, EN/NE title & 1-line, linked category, order, show/hide).
    - "Our story": show/hide toggle, EN/NE heading & text, photo URL, EN/NE button label.
    - Prefill General Store defaults (EN + NE) in the form only; published **only after the owner saves**.
  - Add a responsive **Preview** toggle (`360px Mobile | Desktop`, `Light | Dark`, `EN | NE`) inside the console.

- [ ] **12. Catalog Editor Enhancements (`unit`, `imageUrl`, `tag`, `featured`)**
  - Add bilingual `unit` field (`en`/`ne`) to item create/edit dialog and table in `CatalogEditor`.
  - Add image URL validation, tag input, and quick `featured` toggle in the table.

---

## Phase 5: Verification & Documentation

- [ ] **13. Full Verification & Before/After Screenshots**
  - Run `pnpm lint`, `pnpm typecheck`, `pnpm --filter @chowk/api test:unit`, `pnpm --filter @chowk/web test`, and `pnpm --filter @chowk/web test:responsive`.
  - Verify in browser: no horizontal scroll at `360px`, visible keyboard focus, empty sections/missing images, `Asia/Kathmandu` open/next-day status, org color test matrix (Violet, Pale Yellow, Dark Green, Red), and console edit -> public site propagation.
  - Capture before/after screenshots (mobile & desktop, light & dark, EN & NE) and update `CHANGELOG.md` + `AGENTS.md` status log.

---

## Later / Follow-up Tasks (Out of Scope for Initial Redesign)

- [ ] **14. Direct Image Upload for Shop & Catalog Photos**
  - Currently owners can only paste `http(s)` image URLs (`logoUrl`, `heroImageUrl`, `imageUrl`). Add an image upload endpoint + storage driver in `apps/api` and file picker UI in the Template Console with file-size/type validation.

---

## Phase 6: Shared Shop Components Refactor (Zero Change to `GENERAL`)

- [x] **15. Extract reusable `GENERAL` shop components to `apps/web/src/components/shop/shared/`**
  - Move `brand-icons.tsx`, `header.tsx`, `mobile-sticky-bar.tsx`, `hero.tsx`, `item-card.tsx`, `catalog-view.tsx`, and `skeletons.tsx` into `apps/web/src/components/shop/shared/` with clean template props (e.g. `fallbackIcon`, `showDirections`, `showWhatsapp`).
  - Keep `GENERAL` looking and behaving identically; verify with `pnpm typecheck`, `pnpm lint`, and `pnpm --filter @chowk/web test`.

---

## Phase 7: `MENU_QR` Redesign & Console Updates

- [x] **16. `MENU_QR` Home, Menu Catalog & Skeletons (`/himal-kitchen`)**
  - Update `ShopHome` & `CatalogView` for `MENU_QR` using `shared/` components: compact header + mobile sticky bar (Call, Directions), status-aware hero with prominent "View menu" CTA, category shortcuts, 2/4-col dish cards (remove generic filler descriptions), `Table N` badge + search + scroll-spy chips on `/[slug]/catalog`, and `MenuQrHomeSkeleton` / `MenuQrCatalogSkeleton`.
  - Clean up `himal-kitchen` in `seed-demo.ts` (fixed `picsum.photos/seed/<dish>/600/600` with TODO, remove generic filler descriptions, keep `MENU_QR` dine-in only).
- [x] **17. `MENU_QR` Console Alignment**
  - Ensure `ShopProfileEditor` & `CatalogEditor` support `MENU_QR` bilingual tagline, photo URL, primary color WCAG AA warning + preview, and dish tags/units.

---

## Phase 8: `TRACKING` Redesign & Console Updates

- [ ] **18. `TRACKING` Home, Track Lookup & Timeline (`/speedy-garage`, `/speedy-garage/track`)**
  - Update `ShopHome` & `TrackView` / `TrackClient` using `shared/` components: compact header + mobile sticky bar (Call, WhatsApp, Directions), remove `var(--brand-gradient)` top bar, status-aware hero + inline tracking lookup on home, friendly EN/NE status labels, explicit **"Next step"** callout + shop contact fallback in `TrackClient`, and `TrackingLookupSkeleton`.
  - Clean up `speedy-garage` in `seed-demo.ts` (remove generic filler descriptions, use `Wrench` icon fallback or fixed seed images with TODO).
- [ ] **19. `TRACKING` Console Alignment**
  - Ensure `ShopProfileEditor`, `TrackingWorkflowEditor`, and `TrackingManager` share the WCAG AA primary color warning + preview.
