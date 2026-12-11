# Chowk templates

Shop profile and catalog management API behavior is documented in [shops-and-catalog.md](shops-and-catalog.md), and public web rendering is documented in [web-public-site.md](web-public-site.md).

| Feature        | `GENERAL`                                 | `TRACKING`                                                        | `MENU_QR`                            |
| -------------- | ----------------------------------------- | ----------------------------------------------------------------- | ------------------------------------ |
| Shop admin     | None; superadmin manages static item list | Manages workflow and jobs (API planned)                           | Manages menu                         |
| Public page    | Static listing and business details       | `/track` UI live (submit disabled until tracking API exists)      | View-only menu; no ordering          |
| Workflow       | —                                         | Per-shop steps; price/bill optional until job completes (planned) | —                                    |
| Contact/action | Call now, see location                    | Call now, see location, WhatsApp, Call to book                    | Call now, see location, Call to book |
| QR             | —                                         | —                                                                 | `?table=N` chip on `/catalog`        |

## Shared site sections

| Section | Content                                                                                                       |
| ------- | ------------------------------------------------------------------------------------------------------------- |
| Header  | Logo, name, short description, language toggle, call now, see location (plus WhatsApp for `TRACKING`)         |
| Hero    | Welcome, about, hero image                                                                                    |
| Ad slot | `AdSlot` placeholder after content (renders `null` for now)                                                   |
| Footer  | `GENERAL`: map, contact, opening hours, Google review, socials; `MENU_QR`: opening hours; `TRACKING`: compact |
