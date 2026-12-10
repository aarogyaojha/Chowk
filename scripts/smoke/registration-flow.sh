#!/usr/bin/env bash
set -euo pipefail

echo "Restart the API before each run: the throttle is in memory"

BASE_URL="${BASE_URL:-http://localhost:3001/api/v1}"
: "${SUPERADMIN_EMAIL:?SUPERADMIN_EMAIL is required}"
: "${SUPERADMIN_PASSWORD:?SUPERADMIN_PASSWORD is required}"

TS="$(date +%s)"
SHOP_ID=""
PASSWORD="SmokePassword123!"
EMAIL_1="smoke-user1-${TS}@chowk.test"
EMAIL_2="smoke-user2-${TS}@chowk.test"

CURRENT_STEP="init"
ORIG_SELF_REG=""
ADMIN_TOKEN=""
LAST_STATUS=""
LAST_HEADERS=""
LAST_BODY=""

cleanup() {
  local exit_code=$?
  if [[ -n "${ORIG_SELF_REG}" && -n "${ADMIN_TOKEN}" ]]; then
    curl -s -X PATCH "${BASE_URL}/settings" \
      -H "Authorization: Bearer ${ADMIN_TOKEN}" \
      -H "Content-Type: application/json" \
      -d "{\"selfRegistration\":{\"enabled\":${ORIG_SELF_REG}}}" >/dev/null || true
  fi
  if [[ $exit_code -ne 0 ]]; then
    echo "FAILED at ${CURRENT_STEP}" >&2
  fi
}
trap cleanup EXIT

redact_and_print() {
  local raw="$1"
  node -e '
    const raw = process.argv[1];
    const sep = raw.indexOf("\r\n\r\n") !== -1 ? "\r\n\r\n" : "\n\n";
    const idx = raw.indexOf(sep);
    const head = idx === -1 ? raw : raw.slice(0, idx);
    const body = idx === -1 ? "" : raw.slice(idx + sep.length);
    const redactedHead = head
      .split(/\r?\n/)
      .map((line) => {
        if (/^set-cookie:/i.test(line)) {
          const val = line.replace(/^set-cookie:\s*/i, "");
          return "Set-Cookie: " + val.slice(0, 8) + "...";
        }
        return line;
      })
      .join("\n");
    const redactedBody = body.replace(/"accessToken"\s*:\s*"([^"]{8})[^"]*"/g, "\"accessToken\":\"$1...\"");
    process.stdout.write(redactedHead + "\n\n" + redactedBody + "\n");
  ' "$raw"
}

do_request() {
  local method="$1"
  local url="$2"
  local data="${3:-}"
  local token="${4:-}"
  local args=(-s -i -X "$method" "$url" -H "Content-Type: application/json")
  if [[ -n "$token" ]]; then
    args+=(-H "Authorization: Bearer ${token}")
  fi
  if [[ -n "$data" ]]; then
    args+=(-d "$data")
  fi
  local raw
  raw="$(curl "${args[@]}")"
  redact_and_print "$raw"
  LAST_STATUS="$(node -e 'const m = process.argv[1].match(/^HTTP\/\S+\s+(\d+)/m); console.log(m ? m[1] : "");' "$raw")"
  LAST_HEADERS="$(node -e 'const r = process.argv[1]; const i = r.indexOf("\r\n\r\n") !== -1 ? r.indexOf("\r\n\r\n") : r.indexOf("\n\n"); console.log(i === -1 ? r : r.slice(0, i));' "$raw")"
  LAST_BODY="$(node -e 'const r = process.argv[1]; const i = r.indexOf("\r\n\r\n") !== -1 ? r.indexOf("\r\n\r\n") + 4 : r.indexOf("\n\n") + 2; console.log(i > 1 ? r.slice(i) : "");' "$raw")"
  if [[ "$LAST_STATUS" == "429" ]]; then
    echo "Hint: received 429 — restart the API before each run: the throttle is in memory" >&2
    exit 1
  fi
}

assert_status() {
  local expected="$1"
  if [[ "$LAST_STATUS" != "$expected" ]]; then
    echo "Expected HTTP $expected, got $LAST_STATUS" >&2
    exit 1
  fi
}

assert_error_code() {
  local expected="$1"
  local actual
  actual="$(node -e 'const b = JSON.parse(process.argv[1]); console.log(b?.error?.code ?? "");' "$LAST_BODY")"
  if [[ "$actual" != "$expected" ]]; then
    echo "Expected error.code=$expected, got $actual" >&2
    exit 1
  fi
}

step() {
  CURRENT_STEP="STEP $1: $2"
  echo "=== ${CURRENT_STEP} ==="
}

step 1 "GET /settings/public"
do_request GET "${BASE_URL}/settings/public"
assert_status 200
ORIG_SELF_REG="$(node -e 'const b = JSON.parse(process.argv[1]); console.log(String(b.data.selfRegistrationEnabled));' "$LAST_BODY")"
if [[ "$ORIG_SELF_REG" == "true" ]]; then
  do_request POST "${BASE_URL}/auth/login" "{\"identifier\":\"${SUPERADMIN_EMAIL}\",\"password\":\"${SUPERADMIN_PASSWORD}\"}"
  assert_status 200
  ADMIN_TOKEN="$(node -e 'console.log(JSON.parse(process.argv[1]).data.accessToken)' "$LAST_BODY")"
  do_request PATCH "${BASE_URL}/settings" '{"selfRegistration":{"enabled":false}}' "$ADMIN_TOKEN"
  assert_status 200
fi

step 2 "POST /auth/register with selfRegistration OFF (expect 403 AUTH_REGISTRATION_DISABLED)"
do_request POST "${BASE_URL}/auth/register" "{\"name\":\"Smoke One\",\"email\":\"${EMAIL_1}\",\"password\":\"${PASSWORD}\"}"
assert_status 403
assert_error_code "AUTH_REGISTRATION_DISABLED"
node -e '
  const line = process.argv[1].split(/\r?\n/).find((l) => /^x-ratelimit-remaining:/i.test(l));
  console.log(line ?? "X-RateLimit-Remaining: (missing)");
' "$LAST_HEADERS"

step 3 "POST /auth/login as superadmin"
do_request POST "${BASE_URL}/auth/login" "{\"identifier\":\"${SUPERADMIN_EMAIL}\",\"password\":\"${SUPERADMIN_PASSWORD}\"}"
assert_status 200
ADMIN_TOKEN="$(node -e 'console.log(JSON.parse(process.argv[1]).data.accessToken)' "$LAST_BODY")"

step 3a "POST /shops create real TRACKING shop for approval"
SHOP_SLUG="smoke-${TS}"
do_request POST "${BASE_URL}/shops" "{\"slug\":\"${SHOP_SLUG}\",\"name\":{\"en\":\"Smoke Shop\",\"ne\":\"स्मोक पसल\"},\"templateType\":\"TRACKING\",\"businessType\":\"GARAGE\"}" "$ADMIN_TOKEN"
assert_status 201
SHOP_ID="$(node -e 'console.log(JSON.parse(process.argv[1]).data._id)' "$LAST_BODY")"

step 4 "PATCH /settings to enable selfRegistration"
do_request PATCH "${BASE_URL}/settings" '{"selfRegistration":{"enabled":true}}' "$ADMIN_TOKEN"
assert_status 200

step 5 "POST /auth/register first user (expect 202)"
do_request POST "${BASE_URL}/auth/register" "{\"name\":\"Smoke One\",\"email\":\"${EMAIL_1}\",\"password\":\"${PASSWORD}\"}"
assert_status 202
BODY_FIRST="$LAST_BODY"

step 6 "POST /auth/register duplicate same user (expect 202 and identical body except requestId)"
do_request POST "${BASE_URL}/auth/register" "{\"name\":\"Smoke One\",\"email\":\"${EMAIL_1}\",\"password\":\"${PASSWORD}\"}"
assert_status 202
BODY_DUP="$LAST_BODY"
node -e '
  const a = JSON.parse(process.argv[1]);
  const b = JSON.parse(process.argv[2]);
  if (a.meta) delete a.meta.requestId;
  if (b.meta) delete b.meta.requestId;
  if (a.requestId) delete a.requestId;
  if (b.requestId) delete b.requestId;
  if (JSON.stringify(a) !== JSON.stringify(b)) {
    console.error("Duplicate response bodies differ:", a, b);
    process.exit(1);
  }
' "$BODY_FIRST" "$BODY_DUP"

step 7 "POST /auth/login pending user with wrong password (expect 401 AUTH_INVALID_CREDENTIALS)"
do_request POST "${BASE_URL}/auth/login" "{\"identifier\":\"${EMAIL_1}\",\"password\":\"WrongPassword123!\"}"
assert_status 401
assert_error_code "AUTH_INVALID_CREDENTIALS"

step 8 "POST /auth/login pending user with right password (expect 403 AUTH_ACCOUNT_PENDING)"
do_request POST "${BASE_URL}/auth/login" "{\"identifier\":\"${EMAIL_1}\",\"password\":\"${PASSWORD}\"}"
assert_status 403
assert_error_code "AUTH_ACCOUNT_PENDING"

step 9 "GET /users?status=PENDING"
do_request GET "${BASE_URL}/users?status=PENDING" "" "$ADMIN_TOKEN"
assert_status 200
USER_1_ID="$(node -e '
  const list = JSON.parse(process.argv[1]).data;
  const u = list.find((x) => x.email === process.argv[2]);
  if (!u) process.exit(1);
  console.log(u.id);
' "$LAST_BODY" "$EMAIL_1")"

step 10 "POST /users/:id/approve first user (expect 200)"
do_request POST "${BASE_URL}/users/${USER_1_ID}/approve" "{\"shopId\":\"${SHOP_ID}\"}" "$ADMIN_TOKEN"
assert_status 200

step 11 "POST /auth/login as approved user"
do_request POST "${BASE_URL}/auth/login" "{\"identifier\":\"${EMAIL_1}\",\"password\":\"${PASSWORD}\"}"
assert_status 200
SHOP_TOKEN="$(node -e 'console.log(JSON.parse(process.argv[1]).data.accessToken)' "$LAST_BODY")"

step 12 "GET /auth/me as approved user"
do_request GET "${BASE_URL}/auth/me" "" "$SHOP_TOKEN"
assert_status 200

step 13 "PATCH /settings as approved shop admin (expect 403 AUTH_FORBIDDEN)"
do_request PATCH "${BASE_URL}/settings" '{"phone":{"enabled":false}}' "$SHOP_TOKEN"
assert_status 403
assert_error_code "AUTH_FORBIDDEN"

step 14 "Register second user, reject (200), then register again with same email (expect 202 and new PENDING user)"
do_request POST "${BASE_URL}/auth/register" "{\"name\":\"Smoke Two\",\"email\":\"${EMAIL_2}\",\"password\":\"${PASSWORD}\"}"
assert_status 202
do_request GET "${BASE_URL}/users?status=PENDING" "" "$ADMIN_TOKEN"
assert_status 200
USER_2_ID="$(node -e '
  const list = JSON.parse(process.argv[1]).data;
  const u = list.find((x) => x.email === process.argv[2]);
  if (!u) process.exit(1);
  console.log(u.id);
' "$LAST_BODY" "$EMAIL_2")"
do_request POST "${BASE_URL}/users/${USER_2_ID}/reject" '{"reason":"Smoke reject"}' "$ADMIN_TOKEN"
assert_status 200
do_request POST "${BASE_URL}/auth/register" "{\"name\":\"Smoke Two Retry\",\"email\":\"${EMAIL_2}\",\"password\":\"${PASSWORD}\"}"
assert_status 202
do_request GET "${BASE_URL}/users?status=PENDING" "" "$ADMIN_TOKEN"
assert_status 200
USER_2_NEW_ID="$(node -e '
  const list = JSON.parse(process.argv[1]).data;
  const u = list.find((x) => x.email === process.argv[2]);
  if (!u || u.id === process.argv[3]) process.exit(1);
  console.log(u.id);
' "$LAST_BODY" "$EMAIL_2" "$USER_2_ID")"
echo "New pending user ID: ${USER_2_NEW_ID} (replaced rejected ${USER_2_ID})"
echo "ALL SMOKE STEPS PASSED"
