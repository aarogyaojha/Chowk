# Tracking Template (`TRACKING`) — Design System (`DESIGN.md`)

> Scoped strictly to `data-template="TRACKING"` (demo: `/speedy-garage`, `/speedy-garage/track`).
> Designed at `360px` first for a customer opening a link or QR to check repair/service status, what happens next, and how to contact the shop.

---

## 1. Design Principles

1. **Status & next step first**: A customer opening a tracking link wants an immediate answer: _Where is my item/vehicle right now, what happens next, and how do I call or message the shop?_
2. **Calm, readable timeline**: Show friendly EN/NE status labels (not raw enums like `OPEN`), clearly highlight the **current step** and **next step**, and show price/bill notes only when `COMPLETED`.
3. **Brand consistency**: Uses Qevyra light/dark fixed tokens, `Plus Jakarta Sans` (600 headings), `Inter` (body), `Noto Sans Devanagari` (Nepali), pill buttons/chips/badges, `16px` cards, `10px` inputs, flat `1px` borders, **no gradient bars/heroes**, and `prefers-reduced-motion`.
4. **One color per org**: Same OKLCH derivation (`theme.ts`) and `>= 3:1` background / `>= 4.5:1` text contrast checks as `GENERAL`.

---

## 2. Tokens & Components

Reuses the fixed + org-derived token table in [general-store/DESIGN.md](../general-store/DESIGN.md#2-design-tokens) and shared primitives in `apps/web/src/components/shop/shared/`:

- **Header (`shared/header.tsx`)**: Compact row with logo (or first-letter mark on `--primary` + dynamic favicon), shop name linking home, **one** language button, **one** theme toggle, plus **Call**, **WhatsApp**, and **Directions** on desktop (`md+`).
- **Mobile Sticky Bottom Bar (`shared/mobile-sticky-bar.tsx`)**: Fixed bottom (`< md`, `pb-20 md:pb-0` on wrapper) with **Call**, **WhatsApp**, and **Directions** (`44px+` tap targets).
- **Timeline Card (`TrackClient`)**: Flat `16px` card (`rounded-2xl border border-border`), friendly EN/NE status badge, vertical stepper with done (`✓`), active (`●` with `--accent-surface` ring), and explicit **"Next step"** callout + **"Questions? Call or WhatsApp"** inline actions.
- **Loaders (`shared/skeletons.tsx`)**: `TrackingHomeSkeleton` & `TrackingLookupSkeleton` matching `TRACKING` layouts (never `GENERAL` skeletons); route `loading.tsx` stays neutral.

---

## 3. Page Architecture (`TRACKING`)

### 3.1 Home (`/[slug]`)

1. **Compact Hero + Inline Track Card**: Open/closed status badge (`Asia/Kathmandu`), shop name (`h1`), 1-line tagline, address, and a prominent **"Track your service"** card with inline lookup input (or direct link to `/[slug]/track`) right above the fold.
2. **Popular Services**: Optional compact 2-col mobile / 4-col desktop grid (with neutral `Wrench` icon fallback).
3. **Our Story / About**: Compact 2-col block if set.
4. **Footer**: Compact contacts, hours (today highlighted), and `Powered by Qevyra`.

### 3.2 Track Page (`/[slug]/track`)

- `10px`-radius lookup `Input` (phone or tracking code, `44px+` height), pill submit button, skeleton loader while searching, and clear step-by-step timeline with **"Next step"** and shop contact actions.

---

## 4. Template Console (`TRACKING`)

- Bilingual (`en` + `ne`) hero tagline & photo URL, primary color picker with WCAG AA warning & preview, `TrackingWorkflowEditor` (steps 2–12), and `TrackingManager` (jobs & status updates).
