# ADR 0009: SMS provider abstraction and OTP phone verification

## Status

Accepted

## Context

Chowk needs phone number verification via 6-digit OTPs before enabling vendor SMS integrations, while keeping local development ergonomic and production safe when no vendor driver is configured.

## Decision

- Abstract SMS delivery behind `SmsProvider` in `apps/api/src/sms/` with `disabled`, `console` (`development` only), and `memory` (`test` only) drivers selected via `SMS_PROVIDER`.
- Store OTP challenges in `otpChallenges` using HMAC-SHA256 hashes keyed with `OTP_SECRET` over challenge ID, phone snapshot, and code, with a TTL index on `expiresAt` and atomic `attempts` increments on confirmation.
- Gate verification and phone login with `sms.enabled` and `phone.verificationRequired` in `platformSettings`, enforcing cross-field validity in `validatePlatformSettings`.

## Consequences

- Adding a production SMS vendor requires one driver class and one registry entry.
- Production deployments cannot accidentally boot with `console` or `memory` SMS drivers.
- Plaintext OTP codes are never persisted or written to audit logs.
