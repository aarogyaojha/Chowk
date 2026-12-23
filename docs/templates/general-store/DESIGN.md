# General Store Template (`GENERAL`) — Design System (`DESIGN.md`)

> Scoped strictly to `data-template="GENERAL"` (demo: `/ram-kirana`, `/ram-kirana/catalog`) and the General Store sections of the Template Console.
> Do **not** alter `MENU_QR` or `TRACKING` templates; create General Store variants where components are shared.
> Note: Tokens, typography, radii, and motion rules below align with Qevyra's brand system in `apps/web/src/app/globals.css`, `apps/web/src/app/layout.tsx`, and `apps/web/src/components/ui/`. (`docs/BRAND.md` was not present on disk.)

---

## 1. Design Principles

1. **Neighbours on cheap Android phones first (360px)**: Design at `360px` width before scaling up. Every primary action must be reachable with one thumb and every tap target must be at least `44×44px`.
2. **Instant answers over decoration**: Visitors want three things immediately: _Is it open right now? What does it cost? How do I call or get there?_
3. **Clean, bright local shop**: Flat surfaces with `1px` borders, readable type, and real shop/product imagery. No glassmorphism and **no gradient hero**.
4. **One color per org**: Each shop can customize one primary color (Violet `#6D28D9` is only the default). Nothing in `GENERAL` may hardcode violet where the org color should apply.
5. **Bilingual & graceful**: Every customer-facing label and shop-editable text supports English (`en`) and Nepali (`ne`). Missing images fall back to neutral category icon tiles; missing or generic descriptions are hidden; empty sections collapse cleanly.

---

## 2. Design Tokens

All base tokens match Qevyra's light/dark palette in `apps/web/src/app/globals.css`. Org-derived tokens override `--primary`, `--primary-hover`, `--primary-foreground`, `--primary-text`, `--accent-surface`, and `--ring` via `[data-org-theme="custom"]`.

### 2.1 Fixed Brand Tokens (Light & Dark)

| Token                           | Light Mode            | Dark Mode             | Usage                                         |
| ------------------------------- | --------------------- | --------------------- | --------------------------------------------- |
| `--background`                  | `#FFFFFF`             | `#0B0B1F`             | Page background                               |
| `--card`                        | `#FFFFFF`             | `#14143A`             | Cards, sticky bars, header/footer             |
| `--muted`                       | `#F5F3FF`             | `#14143A`             | Subtle surface fills, neutral icon tiles      |
| `--foreground`                  | `#12123A`             | `#F5F3FF`             | Primary headings and body text                |
| `--muted-foreground`            | `#5B5B7B`             | `#A5A3C7`             | Secondary text, units, addresses, closed days |
| `--border`                      | `#E4E0F5`             | `#2A2A5C`             | `1px` card, section, and table dividers       |
| `--input`                       | `#857FA8`             | `#6666AD`             | Form input borders                            |
| `--placeholder`                 | `#6B6B8A`             | `#8A88AE`             | Input placeholder text                        |
| `--destructive`                 | `#DC2626`             | `#F87171`             | Validation errors, danger actions             |
| `--status-completed-bg` / `-fg` | `#F1F0F8` / `#5B5B7B` | `#1E1E4D` / `#A5A3C7` | "Closed" status badge                         |

### 2.2 Org-Derived Tokens (Violet Default, Never Hardcoded)

| Token                  | Default (Violet) Light | Default (Violet) Dark | Usage in `GENERAL`                                        |
| ---------------------- | ---------------------- | --------------------- | --------------------------------------------------------- |
| `--primary`            | `#6D28D9`              | `#7C3AED`             | Primary CTA buttons, active category chips                |
| `--primary-hover`      | `#5B21B6`              | `#6D28D9`             | Hover state for primary buttons                           |
| `--primary-foreground` | `#FFFFFF`              | `#FFFFFF`             | Text/icons on `--primary`                                 |
| `--primary-text`       | `#6D28D9`              | `#A78BFA`             | Links, prices, chip/tag/"Open now" text, today highlight  |
| `--accent-surface`     | `#EDE9FE`              | `#1E1E4D`             | Category chip/tag/"Open now" tint, today's hours row tint |
| `--ring`               | `#7C3AED`              | `#A78BFA`             | Keyboard `:focus-visible` outline (`2px solid`)           |

### 2.3 How Org Color Is Derived (`apps/web/src/lib/theme.ts`)

1. **Input**: Hex `#RRGGBB` from `shop.themeColor` (defaults to `#6D28D9` if unset).
2. **OKLCH conversion**: Convert sRGB to OKLCH (`L`, `C`, `h`) to adjust lightness perceptually without shifting hue.
3. **Button fill & ink (`--primary`, `--primary-foreground`)**:
   - **Page visibility (`>= 3.0:1`)**: First ensure the button fill has `>= 3.0:1` contrast against `--background` (`#FFFFFF` in light mode, `#0B0B1F` in dark mode) so pale org colors (like pale yellow `#FEF08A`) never disappear on the page—darken in light mode or lighten in dark mode if needed and flag `adjusted = true`.
   - **Text contrast (`>= 4.5:1`)**: Check contrast of `#FFFFFF` and `#12123A` against that fill; if neither reaches `>= 4.5:1` (WCAG AA), darken lightness `L` until `#FFFFFF` achieves `>= 4.5:1` and flag `adjusted = true`.
4. **Hover (`--primary-hover`)**: Shift `--primary` lightness `L - 0.06` in OKLCH.
5. **Tints (`--accent-surface`)**: Mix source color with `#FFFFFF` at `10%` (light) and `#14143A` at `22%` (dark).
6. **Links, prices & chip text (`--primary-text`)**: Darken against `#FFFFFF` and `#accent-surface` until `>= 4.5:1` (light); lighten against `#14143A` and `#accent-surface` until `>= 4.5:1` (dark).
7. **Console warning & preview**: If `adjusted === true` (e.g., pale yellow `#FEF08A`), the console warns the owner that the shade was adjusted for WCAG AA readability and shows live Light/Dark previews. Test matrix: Violet (`#6D28D9`), Pale Yellow (`#FEF08A`), Dark Green (`#14532D`), Red (`#DC2626`).

### 2.4 Typography Tokens

- **Fonts** (already loaded in `apps/web/src/app/layout.tsx`):
  - Headings: `Plus Jakarta Sans` (**weight `600`** for headings, `--font-heading`)
  - Body: `Inter` (`400`, `500`, `--font-body`)
  - Nepali: `Noto Sans Devanagari` (`400`, `500`, `600`, `700`, `--font-devanagari`)
- **Scale (mobile-first)**:
  - Hero H1: `1.5rem` (24px) mobile / `2rem` (32px) desktop, `font-semibold` (`600`), `leading-tight`
  - Section H2: `1.25rem` (20px) mobile / `1.5rem` (24px) desktop, `font-semibold` (`600`)
  - Card / Item Title: `0.9375rem` (15px)–`1rem` (16px), `font-semibold`, `leading-snug`
  - Body text: `1rem` (16px), `leading-relaxed`
  - Meta / Unit / Address: `0.875rem` (14px)
  - Badge / Tag / Ad label: `0.75rem` (12px), `font-semibold`

### 2.5 Spacing, Radius & Motion Tokens

- **Spacing**:
  - Side padding: `16px` (`px-4`) on mobile, `24px` (`sm:px-6`) above.
  - Section vertical padding: `24px` (`py-6`) on mobile, `32px` (`sm:py-8`) on desktop (catalog category sections: `py-4 sm:py-6`).
  - Tap targets: `min-h-11` (`44px`) and `min-w-11` (`44px`) on all interactive controls on mobile.
- **Radius**:
  - Buttons, category chips, tags & badges: `rounded-full` (pill)
  - Cards & hero photo frame: `16px` (`rounded-2xl`)
  - Inputs & textareas: `10px` (`rounded-[10px]`)
  - Surfaces: flat with `1px` `border-border` (no drop shadows, no glassmorphism)
- **Motion**:
  - Micro-interactions: `150ms` color/transform (`active:scale-[0.98]` on buttons), `scroll-behavior: smooth`.
  - Respect `@media (prefers-reduced-motion: reduce)`: disable smooth scroll and entrance/transition motion.

---

## 3. Components (shadcn/ui Base + General Store Variants)

Base primitives live in `apps/web/src/components/ui/`. General Store uses scoped variants (`gs-*`) or dedicated `GeneralStore*` components so `MENU_QR`, `TRACKING`, and marketing pages are untouched.

### 3.1 `Button`

- **What it is**: Primary interactive trigger for calls, directions, catalog navigation, and console actions.
- **Why & when to use**: High-emphasis CTAs (`gs-primary` for Call / View items) and secondary actions (`gs-secondary` / `gs-outline` for Directions / WhatsApp).
- **How to use**: Import `Button` with `variant="gs-primary" | "gs-secondary" | "gs-outline" | "gs-ghost"` and `rounded-full min-h-11`.
- **States**: Default, hover (`bg-primary-hover` / `bg-muted`), `:focus-visible` (`2px` `--ring`), active (`active:scale-[0.98]`), disabled (`opacity-50`).
- **Do / Don't**: Keep labels 1–3 words; ensure `min-h-11` (`44px`) on mobile; never hardcode violet (use `--primary` / `--primary-foreground`).
- **Customisation record**: Scoped `gs-*` variants with `rounded-full` pill shape and `min-h-11` mobile tap height using org-derived `--primary` tokens.

### 3.2 `Card`

- **What it is**: Flat `16px`-radius container with `1px` border (`border-border bg-card`).
- **Why & when to use**: Product items (2-col mobile / 4-col desktop), "What we do" examples, and console preview blocks.
- **How to use**: Use `<Card variant="gs">` (`rounded-2xl border border-border bg-card p-3 sm:p-4`).
- **States**: Static default, interactive link hover (`hover:border-primary`).
- **Do / Don't**: Keep padding compact (`p-3` mobile, `p-4` desktop); don't use drop shadows or nested cards.
- **Customisation record**: Added `gs` variant with compact mobile padding (`p-3 sm:p-4`) vs default `p-6`.

### 3.3 `Badge`

- **What it is**: Pill-shaped inline status or product tag indicator (`rounded-full`).
- **Why & when to use**: Shop open/closed status (`gs-open` using org-derived `--accent-surface` + `--primary-text`, `gs-closed` using fixed `--status-completed-*`) and explicit item tags (`gs-tag` using org-derived `--accent-surface` + `--primary-text`).
- **How to use**: Render `<Badge variant="gs-tag">` only when `item.tags.length > 0`, and `<Badge variant={open ? "gs-open" : "gs-closed"}>` in hero/footer.
- **States**: Static; no hover state.
- **Do / Don't**: Never render empty tag containers; use org-derived `--accent-surface` / `--primary-text` for "Open now" and item tags, and `--status-completed-*` for "Closed".
- **Customisation record**: Added `gs-tag`, `gs-open`, `gs-closed` pill variants.

### 3.4 `Input` & `Textarea`

- **What it is**: `10px`-radius (`rounded-[10px]`) form fields for catalog search and bilingual console editing.
- **Why & when to use**: Catalog search bar (`Input` with search icon and clear button) and console `en` + `ne` pairs.
- **How to use**: Use `rounded-[10px] min-h-11 text-base` with a visible `<label>` or `aria-label` and `error` prop.
- **States**: Default, focus (`2px` `--ring`), error (`border-destructive`), disabled.
- **Do / Don't**: Always `16px` (`text-base`) on mobile to prevent zoom; never use placeholder alone without a label.
- **Customisation record**: Reuses existing `Input` / `Textarea` (`rounded-[10px] min-h-11`).

### 3.5 `ToggleGroup`

- **What it is**: Segmented pill toggle built on Radix `toggle-group` for mutually exclusive choices.
- **Why & when to use**: Console preview switches (`360px Mobile | Desktop`, `Light | Dark`, `EN | NE`).
- **How to use**: `<ToggleGroup type="single">` with `min-h-11 min-w-11` items and `rounded-full` active state (`bg-primary text-primary-foreground`).
- **States**: Unselected, selected, `:focus-visible`.
- **Do / Don't**: Keep to 2–4 options; use scrollable category chips for catalog categories.
- **Customisation record**: Added via shadcn/Radix `toggle-group` with `44px` tap targets.

### 3.6 `Table`, `Separator`, `Skeleton`, `Switch`

- **`Table`**: Horizontally scrollable (`overflow-x-auto`) catalog table in the Template Console only.
- **`Separator`**: `1px` `bg-border` divider in footer, ad rows, and console sections.
- **`Skeleton`**: Flat `bg-muted` placeholder matching target aspect ratios (respects `prefers-reduced-motion`).
- **`Switch`**: Binary toggle in `min-h-11` clickable row for console featured/available/show-hide toggles.

---

## 4. Page & Section Architecture (`GENERAL` only)

### 4.1 Header & Mobile Sticky Bottom Bar

- **Header**: Compact single row: logo + shop name (both link home to `/[slug]?lang=...`), **one** language button (`EN` / `ने`), **one** theme button. When `logoUrl` is unset, show a circular first-letter mark (Latin or Devanagari grapheme via `Intl.Segmenter`) on `bg-primary text-primary-foreground`, and use it as the `GENERAL` shop favicon via `generateMetadata` (uploaded `logoUrl` always wins; Qevyra's logo is untouched). On **desktop (`md+`)**, header also includes **Call** and **Directions** pill buttons with Lucide icons.
- **Mobile Sticky Bottom Bar** (`< md`, fixed bottom with `env(safe-area-inset-bottom)`): 3 equal-width `44px+` buttons — **Call** (Lucide `Phone`), **WhatsApp** (Simple Icons SVG, if set), **Directions** (Lucide `MapPin`, if set). Apply `pb-20 md:pb-0` on the outer page wrapper below `ShopFooter` so the sticky bar **never** covers the footer or "Powered by Qevyra".
- **Footer & Contact Icons (`GENERAL`)**: Use Lucide icons for Phone, Email (`Mail`), Directions (`MapPin`), and Website (`Globe`); use Simple Icons SVGs for Facebook, Instagram, TikTok, WhatsApp, and Google Review.
- **Loaders**: Route-level `loading.tsx` cannot know `shop.templateType` before fetching, so `app/[slug]/loading.tsx` and `app/[slug]/catalog/loading.tsx` render a neutral skeleton (protecting `MENU_QR` and `TRACKING`). `GeneralStoreHomeSkeleton` and `GeneralStoreCatalogSkeleton` match the `GENERAL` layouts and respect `prefers-reduced-motion` (static `bg-muted` blocks).

### 4.2 Hero

- **Content**: Shop name (`h1`), 1-line tagline, **Open status badge + next opening/closing time** in `Asia/Kathmandu` (e.g., `Open now · Closes 8:00 PM`, or if next opening is not today, name the day: `Closed · Opens Sun 7:00 AM`), address line, and a real shop photo (`rounded-2xl`, or neutral shop icon tile if missing). **No gradient background**, and **no duplicate Call/Directions buttons in the hero** (desktop uses header; mobile uses sticky bottom bar).

### 4.3 Home Section Order

1. **Hero**
2. **Category shortcuts** (pill chips linking to `/[slug]/catalog#cat-...`)
3. **Featured items** (2-col mobile / 4-col desktop grid + "View items" pill button)
4. **What we do** (2 columns on desktop, stacked on mobile)
5. **Our story** (2 columns on desktop, stacked on mobile)
6. **Visit us / Footer** (map, contacts, opening hours with **today highlighted** using `--accent-surface` / `--primary-text`, socials, `Powered by Qevyra`)

### 4.4 What We Do

- **Desktop**: 2 columns. Left: heading + short text. Right: up to 3 examples, each with an icon or small photo (`48×48px`), title, and 1-line description. Links to its catalog category if linked; if no category is linked, renders without a link.
- **Mobile**: Stacked vertically.

### 4.5 Our Story

- **Desktop**: 2 columns. Left: heading + story text. Right: shop or owner photo + "View items" pill button linking to `/[slug]/catalog`.
- **Fallback (no photo)**: Show up to 3 item thumbnails (or neutral category icon tiles) in a 3-up row above the "View items" button.
- **Mobile**: Stacked vertically.

### 4.6 Product Cards

- **Grid**: `grid-cols-2` on mobile (`360px`), `lg:grid-cols-4` on desktop.
- **Content**: Real uploaded photo (`rounded-2xl` / top of `16px` card) or neutral category icon tile (no random placeholders), name, unit (`1 kg`, `1 L`), price in `--primary-text`, hide missing/generic descriptions, `--accent-surface` / `--primary-text` pill tag only when set.

### 4.7 Catalog Page (`/[slug]/catalog`)

- `10px`-radius search `Input` (filters EN/NE names live).
- Sticky pill category chips below header with active state updated on scroll (`IntersectionObserver`).
- Smaller section gaps (`py-4 sm:py-6`), 2-col mobile / 4-col desktop grid.

### 4.8 Ads (`AdSlot` for `GENERAL`, Catalog Page Only)

- Shown only on `/[slug]/catalog` (not on the shop home page).
- Compact horizontal rows under one **"Nearby businesses (Ad)"** heading, small `56×56px` thumbnail, title, external link, and explicit `Ad` pill badge.

---

## 5. Template Console (`GENERAL` Shop Editing)

- **Bilingual fields (`en` + `ne`)**: Hero tagline & photo URL, Primary color (with live WCAG AA contrast check, adjustment warning, and Light/Dark preview), "What we do" (show/hide, heading, text, up to 3 examples with icon or photo URL, title, 1-line, linked category, order, show/hide), "Our story" (show/hide, heading, text, photo URL, button label), and Catalog item `unit`, `imageUrl`, `tag`, `featured`.
- **Prefilled defaults**: Empty General Store fields prefill in the console (EN + NE) so owners can edit easily, and are **published only after the owner saves**.
- **Image URLs vs Upload**: Owners currently paste HTTP(S) image URLs (validated for URL format and length). Direct file upload is a separate future task.
- **Live Preview**: Embedded preview with `ToggleGroup` controls for `360px Mobile | Desktop`, `Light | Dark`, and `EN | NE`.
