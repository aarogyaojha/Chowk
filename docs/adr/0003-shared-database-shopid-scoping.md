# Chowk ADR 0003: shared database with shopId scoping

**Context:** Shop data must be isolated while keeping initial operations manageable.

**Decision:** Store tenants in a shared MongoDB database; every tenant document carries `shopId`, and every tenant query filters by it.

**Consequences:** Tenant scoping is a mandatory service and data-access invariant; indexes include `shopId` where appropriate.
