# ADR 0008: Platform feature switches and registration approval

- **Status:** Accepted
- **Date:** 2026-12-10

## Context

Platform-wide behavior needs persisted switches and a controlled onboarding path before shops have a management UI.

## Decision

Store global feature switches in a single MongoDB `platformSettings` document with `_id: "platform"`. Seed it idempotently and read it from the database on each use; defer caching until invalidation is designed.

Keep self-registration disabled by default. Accepted registrations create roleless, shopless `PENDING` users and receive the same HTTP 202 acknowledgement, including duplicate email/phone attempts. Platform users with `users:approve` assign a shop and SHOP roles through one conditional update, or soft-delete and revoke tokens when rejecting.

## Consequences

Feature changes apply immediately across API instances. Duplicate registrations do not disclose account existence. Phone support can be disabled without changing stored numbers. User shop assignments require a live non-`GENERAL` shop. Phone verification and SMS remain separate features.
