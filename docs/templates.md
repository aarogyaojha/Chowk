# Chowk templates

Shop profile and catalog management API behavior is documented in [shops-and-catalog.md](shops-and-catalog.md).

| Feature        | `GENERAL`                                 | `TRACKING`                                              | `MENU_QR`                   |
| -------------- | ----------------------------------------- | ------------------------------------------------------- | --------------------------- |
| Shop admin     | None; superadmin manages static item list | Manages workflow and jobs                               | Manages menu                |
| Public page    | Static listing and business details       | Track by tracking number or mobile number               | View-only menu; no ordering |
| Workflow       | —                                         | Per-shop steps; price/bill optional until job completes | —                           |
| Contact/action | Call now, see location                    | Call to book; WhatsApp button                           | Booking by call             |
| QR             | —                                         | —                                                       | QR code per table           |

## Shared site sections

| Section   | Content                                                                                                     |
| --------- | ----------------------------------------------------------------------------------------------------------- |
| Header    | Logo, name, short description, language toggle, call now, see location                                      |
| Hero      | Welcome, about, image                                                                                       |
| Ad banner | Other business types; targeted by business type                                                             |
| Footer    | Copyright, powered by; `GENERAL` also includes map, contact, opening hours, Google review link, and socials |
