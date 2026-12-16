# Deferred backlog

1. **OTP hardening.** TTL deletion currently affects hourly/daily caps; send cooldown race, send ordering, verification race, `sms.enabled` with disabled provider, old data shapes, and log hygiene test. **Gate:** complete before any real SMS driver or production `SMS_PROVIDER` other than disabled.
2. Email verification and password reset.
3. Cap the total number of pending registrations.
4. Image upload/storage and `next/image` optimization. Shop and catalog image URLs are accepted and rendered via plain `<img>` for now; no upload service is configured.
5. Public web server-to-API throttle bypass. Server fetches from Next.js share one IP against the 120/min public throttle, so an internal bypass or trusted header is needed before real traffic.
6. On-demand revalidation (`revalidateTag`) when admins edit shop or catalog data.
7. SEO sitemap and JSON-LD structured data for public shop pages.
8. Fast-mode deferrals: releases, `CHANGELOG.md` version bumps, extra test suites, CI cleanup, Storybook, Vitest component tests, Playwright e2e, and axe accessibility checks.
9. Dependabot major upgrades, including NestJS 12.
10. k6 performance smoke before launch.
11. Redirects after shop slug changes.
12. Superadmin UI for users, roles, and platform settings management (API endpoints exist; web pages deferred).

- API consistency: admin tracking and catalog endpoints return raw Mongo documents (_id, __v, items wrapper) instead of DTOs with id and the standard data plus meta pagination envelope

## Deferred features (FEATURES-OFF)

- Re-enable `MENU_QR` (`catalog` + `qr` flags in `TEMPLATE_FEATURES`).
- Re-enable `TRACKING` via the `aarogyaojha/TrackIt` workflow and ticket port (see `docs/deferred-features.md`).
- Note: `/public/shops/:slug/catalog` and `/public/shops/:slug/track` API endpoints remain dormant for gated templates.
