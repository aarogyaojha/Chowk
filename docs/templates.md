# Chowk templates

Shop profile and catalog management API behavior is documented in [shops-and-catalog.md](shops-and-catalog.md), and public web rendering is documented in [web-public-site.md](web-public-site.md).

| Feature        | `GENERAL`                                 | `TRACKING`                                                  | `MENU_QR`                                          |
| -------------- | ----------------------------------------- | ----------------------------------------------------------- | -------------------------------------------------- |
| Shop admin     | None; superadmin manages static item list | Manages workflow and jobs                                   | Manages menu + table QR codes                      |
| Public page    | Static listing and business details       | Track by tracking number or mobile number (`/[slug]/track`) | View-only menu; no ordering                        |
| Workflow       | —                                         | Per-shop steps (2–10); price/bill hidden until `COMPLETED`  | —                                                  |
| Contact/action | Call now, see location                    | Call now, see location, WhatsApp, Call to book              | Call now, see location, Call to book               |
| QR             | —                                         | —                                                           | `?table=N` chip + printable QR codes (`/admin/qr`) |

## Shared site sections

| Section | Content                                                                                                       |
| ------- | ------------------------------------------------------------------------------------------------------------- |
| Header  | Logo, name, short description, language toggle, call now, see location (plus WhatsApp for `TRACKING`)         |
| Hero    | Welcome, about, hero image                                                                                    |
| Ad slot | `AdSlot` placeholder after content (renders `null` for now)                                                   |
| Footer  | `GENERAL`: map, contact, opening hours, Google review, socials; `MENU_QR`: opening hours; `TRACKING`: compact |

## Current feature status (`TEMPLATE_FEATURES`)

| Template   | `catalog` | `tracking` | `qr`    | Notes                                                  |
| ---------- | --------- | ---------- | ------- | ------------------------------------------------------ |
| `GENERAL`  | `true`    | `false`    | `false` | Shows first 6 available items if no featured items     |
| `MENU_QR`  | `false`   | `false`    | `false` | Details-only for now (see `docs/deferred-features.md`) |
| `TRACKING` | `false`   | `false`    | `false` | Details-only for now (see `docs/deferred-features.md`) |
