# Menu QR Template (`MENU_QR`) — Design System (`DESIGN.md`)

> Scoped strictly to `data-template="MENU_QR"` (demo: `/himal-kitchen`, `/himal-kitchen/catalog?table=4`).
> Dine-in only, no ordering or payment. Designed at `360px` first for a diner scanning a table QR on a phone.

---

## 1. Design Principles

1. **Menu & prices first**: A diner at a table wants to find dishes and prices in seconds. Put the menu CTA, table badge (`Table 4`), and popular dishes at the top—not long brand prose.
2. **Dine-in clarity**: Clearly state _"View-only menu · Call waiter or front desk to order/book"_; never imply online cart or delivery.
3. **Brand consistency**: Uses Qevyra light/dark fixed tokens, `Plus Jakarta Sans` (600 headings), `Inter` (body), `Noto Sans Devanagari` (Nepali), pill buttons/chips/badges, `16px` cards, `10px` inputs, flat `1px` borders, and `prefers-reduced-motion`.
4. **One color per org**: Same OKLCH derivation (`theme.ts`) and `>= 3:1` background / `>= 4.5:1` text contrast checks as `GENERAL`, including org-tinted `"Open now"` badge.

---

## 2. Tokens & Components

Reuses the exact fixed + org-derived token table in [general-store/DESIGN.md](../general-store/DESIGN.md#2-design-tokens) and shared primitives in `apps/web/src/components/shop/shared/`:

- **Header (`shared/header.tsx`)**: Compact row with logo (or first-letter mark on `--primary` + dynamic favicon), shop name linking home, **one** language button, **one** theme toggle, plus **Call** and **Directions** on desktop (`md+`).
- **Mobile Sticky Bottom Bar (`shared/mobile-sticky-bar.tsx`)**: Fixed bottom (`< md`, `pb-20 md:pb-0` on wrapper) with **Call** and **Directions** (`44px+` tap targets).
- **Menu Cards (`shared/item-card.tsx`)**: Dish photo (`aspect-[4/3]`, lazy-loaded) or neutral `Utensils` icon tile, dish name, optional short dietary/portion note (hide generic filler), price in `--primary-text`, pill tags (`Spicy`, `Veg`, `Popular`) only when set.
- **Loaders (`shared/skeletons.tsx`)**: `MenuQrHomeSkeleton` & `MenuQrCatalogSkeleton` matching `MENU_QR` layouts (never `GENERAL` skeletons); route `loading.tsx` stays neutral.

---

## 3. Page Architecture (`MENU_QR`)

### 3.1 Home (`/[slug]`)

1. **Compact Hero**: Open/closed status badge + next opening/closing time (`Asia/Kathmandu`), shop name (`h1`), 1-line cuisine tagline, address, and **"View menu"** primary pill CTA (`#top`) + real photo (or neutral `Utensils` tile). No gradient hero.
2. **Category Shortcuts**: Pill chips linking to `/[slug]/catalog#cat-...`.
3. **Popular Dishes**: 2-col mobile / 4-col desktop grid + "View full menu" pill button.
4. **Our Story / About (optional compact block)**: Collapsed if empty.
5. **Footer**: Opening hours (today highlighted) + compact contact/address/socials + `Powered by Qevyra`.

### 3.2 Menu Catalog (`/[slug]/catalog?table=N`)

- **Table Chip**: Prominent pill badge (`Table N` / `टेबल N`) when `?table=N` is present.
- **Search & Sticky Chips**: `10px`-radius dish search `Input` + sticky pill category chips with scroll-spy active state, compact section gaps (`py-4 sm:py-5`), and `AdSlot` below menu.

---

## 4. Template Console (`MENU_QR`)

- Bilingual (`en` + `ne`) hero tagline & photo URL, primary color picker with WCAG AA warning & preview, opening hours, catalog categories/dishes (with `portion`/unit & dietary tags), and QR table generator (`QrGenerator`).
