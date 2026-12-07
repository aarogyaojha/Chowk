# Chowk ADR 0002: path-based multi-tenancy

**Context:** Each shop needs a public site under the common SaaS host.

**Decision:** Resolve tenant sites with the path `saas.com/{slug}`.

**Consequences:** Slugs must be unique and reserved values protected; web requests resolve the slug to a shop before rendering tenant content.
