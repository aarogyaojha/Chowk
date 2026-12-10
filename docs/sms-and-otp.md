# SMS provider and phone verification OTP

## SMS provider abstraction

`apps/api/src/sms/` defines the `SmsProvider` interface (`send({ to, message }) => Promise<{ providerMessageId }>`) and `SMS_PROVIDER` injection token.

- `disabled` (`DisabledSmsProvider`): default in all environments; throws `SMS_PROVIDER_UNAVAILABLE` (503).
- `console` (`ConsoleSmsProvider`): allowed only when `NODE_ENV=development`; logs messages with a `[DEV ONLY]` marker.
- `memory` (`MemorySmsProvider`): allowed only when `NODE_ENV=test`; records sent messages in an in-memory `sent` array for tests.

Config validation (`apps/api/src/config.ts`) fails fast on any disallowed `SMS_PROVIDER` / `NODE_ENV` combination (production must use `disabled`), and requires `OTP_SECRET` (min 32 chars, distinct from `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET`) whenever `SMS_PROVIDER` is not `disabled`.

### Adding a real vendor driver

1. Create `apps/api/src/sms/drivers/<vendor>-sms.provider.ts` implementing `SmsProvider`.
2. Register it in `SMS_PROVIDER_REGISTRY` in `apps/api/src/sms/sms-provider.registry.ts` and add its name to `SMS_PROVIDER` in `apps/api/src/config.ts`.

## Phone verification OTP

`otpChallenges` stores `userId`, `purpose` (`PHONE_VERIFY`), normalized `phone` snapshot, `codeHash` (HMAC-SHA256 keyed with `OTP_SECRET` over `${challengeId}:${phone}:${code}`), `attempts`, `expiresAt` (TTL index), and `consumedAt`, plus a `{ userId: 1, createdAt: -1 }` index. Plaintext codes are never stored, logged, or audited.

- `POST /auth/phone/verification/send`: requires authenticated active user, `phone.enabled`, `sms.enabled`, stored phone (`PHONE_NOT_SET`), and unverified phone (`PHONE_ALREADY_VERIFIED`). Enforces `OTP_RESEND_COOLDOWN`, `OTP_MAX_SENDS_PER_HOUR`, and global `SMS_DAILY_LIMIT` (since 00:00 UTC) with `COMMON_RATE_LIMITED`.
- `POST /auth/phone/verification/confirm`: atomically increments `attempts` (`attempts < OTP_MAX_ATTEMPTS`) before constant-time HMAC comparison, marks challenges consumed, and sets `User.phoneVerifiedAt`. Wrong, expired, consumed, locked, or phone-mismatched challenges all return `AUTH_OTP_INVALID` (422).
- `GET /auth/me` includes `phoneVerified: boolean`. When `phone.verificationRequired` is `true`, phone login requires `phoneVerifiedAt !== null` (otherwise `AUTH_INVALID_CREDENTIALS`); email login is unaffected.
