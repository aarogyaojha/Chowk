# Chowk ADR 0001: pnpm monorepo

**Context:** Chowk has a web app, API, and reusable shared contracts that need consistent tooling.

**Decision:** Use a pnpm workspace with `apps/web`, `apps/api`, and `packages/shared` (`@chowk/shared`).

**Consequences:** Root tooling and dependency versions are coordinated; apps remain independently structured workspace packages.
