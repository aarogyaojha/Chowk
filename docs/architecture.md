# Chowk architecture

## Overview

| Concern        | Design                                                                        |
| -------------- | ----------------------------------------------------------------------------- |
| Sites          | `saas.com/{slug}` resolves a shop and template                                |
| Tenant storage | Shared MongoDB database; every tenant document has `shopId`                   |
| Roles          | `superadmin` manages shops/sites; `shop_admin` manages its shop where enabled |
| Templates      | `GENERAL`, `TRACKING`, `MENU_QR`; see [templates](templates.md)               |
| Ads            | Shared ad banner supports other business types and targeting by business type |

## Request flow

```mermaid
flowchart LR
  Visitor[Browser: saas.com/slug] --> Web[Next.js web]
  Web -->|/api/v1 + bearer JWT| API[NestJS API]
  API -->|shopId-scoped query| Mongo[(MongoDB shared database)]
  API -->|response envelope| Web
```

The web resolves the slug through the API. The API authenticates protected requests, resolves the shop, scopes tenant reads and writes by `shopId`, and accesses MongoDB through Mongoose. Public template pages expose only their intended public content.
