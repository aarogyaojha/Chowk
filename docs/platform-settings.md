# Platform settings and registration

`platformSettings` holds one document with `_id: "platform"`, `selfRegistration.enabled` (default `false`), `phone.enabled` (default `true`), `updatedBy`, and timestamps. Seeding creates it with an upsert and leaves an existing document unchanged. Settings are read from MongoDB on each use; there is no cache yet.

Platform administrators with `settings:read` can read all settings. `settings:update` can PATCH either switch; unknown keys are rejected, partial updates preserve omitted values, and each update records before/after values in the audit log. `GET /settings/public` returns only `selfRegistrationEnabled` and `phoneEnabled`.

Public `POST /auth/register` accepts name, email, password, optional phone, and optional note. It is limited to five requests per IP per hour. Disabled self-registration returns `AUTH_REGISTRATION_DISABLED`; sending a phone while phone support is disabled returns `PHONE_DISABLED`. Accepted requests always return HTTP 202 with the same acknowledgement. Duplicate email or normalized phone creates no account, hashes the password, and records `REGISTER_DUPLICATE_IGNORED` without credentials.

Self-registered users have `PENDING` status, no roles, no shop, and `registeredVia: SELF`. Wrong credentials return the generic `AUTH_INVALID_CREDENTIALS`; valid credentials return `AUTH_ACCOUNT_PENDING`. Platform users with `users:approve` can approve or reject a pending user. Approval assigns a shop and SHOP-scope roles atomically; omitted roles use `shop_admin`. Shop IDs cannot be checked against a shops collection yet; add that validation when the shops step introduces the collection. Rejection soft-deletes the account and revokes tokens.

When phone support is off, new phone values are rejected for user create/update and registration, and phone login resolves to generic invalid credentials. Existing stored phone numbers remain. Changing a phone clears `phoneVerifiedAt`; that field is reserved for the next registration step and is unused here.
