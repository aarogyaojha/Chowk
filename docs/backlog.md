# Deferred backlog

1. **OTP hardening.** TTL deletion currently affects hourly/daily caps; send cooldown race, send ordering, verification race, `sms.enabled` with disabled provider, old data shapes, and log hygiene test. **Gate:** complete before any real SMS driver or production `SMS_PROVIDER` other than disabled.
2. Email verification and password reset.
3. Cap the total number of pending registrations.
4. Image upload and storage. Shop and catalog image URLs are accepted for now; no upload service is configured.
5. Storybook, Vitest component tests, Playwright e2e, and axe accessibility checks.
6. Dependabot major upgrades, including NestJS 12.
7. k6 performance smoke before launch.
8. Redirects after shop slug changes.
9. Shop existence checks are enforced for user create, approval, and scope updates; the former TODO is removed.
