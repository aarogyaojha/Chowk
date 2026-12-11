# Responsive standard

Breakpoints follow Tailwind defaults: `sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px, `2xl` 1536px. Build mobile-first: base styles target 360px and scale up with `sm`, `md`, `lg`, and `xl`; do not use max-width-first CSS.

- Prevent horizontal scrolling at every width.
- Use touch targets of at least 44×44px and body text of at least 16px.
- Render images with `next/image` and `sizes` (public shop pages currently use plain `<img loading="lazy">` in aspect-ratio boxes for external URLs).
- Avoid fixed pixel widths on layout containers; wrap tables in their own scrolling container.
- Give hover-only interactions a tap equivalent.
- Root layout sets viewport, language, `100dvh`, safe-area insets, system fonts, and fluid type.
- Use shared `Container` and `Section` components for page content.

Run `pnpm --filter @chowk/web test:responsive`. It runs `apps/web/tests/responsive.spec.ts` against `/`, `/demo-shop`, `/admin`, and `/superadmin` at `360×640`, `390×844`, `768×1024`, `1024×768`, `1280×800`, and `1920×1080`, checks `documentElement.scrollWidth <= innerWidth` and `<768px` `<button>`/`<a>` `44×44px` bounds, and writes screenshots to `apps/web/.responsive-report/`.
