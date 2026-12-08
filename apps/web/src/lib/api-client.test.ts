import assert from "node:assert/strict";
import { test } from "node:test";
import { ApiClientError, apiFetch } from "./api-client";
test("returns success envelope", async () => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:3001/api/v1";
  globalThis.fetch = async () =>
    new Response(JSON.stringify({ success: true, data: { ok: true } }), { status: 200 });
  assert.deepEqual(await apiFetch<{ ok: boolean }>("health"), {
    success: true,
    data: { ok: true },
  });
});
test("throws typed error envelope", async () => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:3001/api/v1";
  globalThis.fetch = async () =>
    new Response(
      JSON.stringify({
        success: false,
        error: { code: "COMMON_NOT_FOUND", message: "missing", details: [], requestId: "req" },
      }),
      { status: 404 },
    );
  await assert.rejects(
    apiFetch("missing"),
    (error: unknown) =>
      error instanceof ApiClientError &&
      error.code === "COMMON_NOT_FOUND" &&
      error.requestId === "req",
  );
});
test("throws internal error with status and request id for non-JSON responses", async () => {
  process.env.NEXT_PUBLIC_API_URL = "http://localhost:3001/api/v1";
  globalThis.fetch = async () =>
    new Response("not json", { status: 502, headers: { "x-request-id": "proxy-req" } });
  await assert.rejects(
    apiFetch("health"),
    (error: unknown) =>
      error instanceof ApiClientError &&
      error.code === "COMMON_INTERNAL_ERROR" &&
      error.status === 502 &&
      error.requestId === "proxy-req",
  );
});
