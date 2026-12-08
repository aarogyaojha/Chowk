import type { ApiResponse, ApiSuccess, ApiErrorDetail, ErrorCode } from "@chowk/shared";
export class ApiClientError extends Error {
  constructor(
    readonly code: ErrorCode,
    readonly status: number,
    readonly details: ApiErrorDetail[] = [],
    readonly requestId?: string,
    message: string = code,
  ) {
    super(message);
    this.name = "ApiClientError";
  }
}
export async function apiFetch<T>(path: string, init?: RequestInit): Promise<ApiSuccess<T>> {
  const base = process.env.NEXT_PUBLIC_API_URL;
  if (!base) throw new Error("NEXT_PUBLIC_API_URL is not configured");
  const response = await fetch(
    new URL(path.replace(/^\//, ""), `${base.replace(/\/$/, "")}/`),
    init,
  );
  let payload: ApiResponse<T>;
  try {
    payload = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new ApiClientError(
      "COMMON_INTERNAL_ERROR",
      response.status,
      [],
      response.headers.get("x-request-id") ?? undefined,
    );
  }
  if (!response.ok || !payload.success) {
    if (!payload.success)
      throw new ApiClientError(
        payload.error.code,
        response.status,
        payload.error.details ?? [],
        payload.error.requestId,
        payload.error.message,
      );
    throw new ApiClientError(
      "COMMON_INTERNAL_ERROR",
      response.status,
      [],
      response.headers.get("x-request-id") ?? undefined,
    );
  }
  return payload;
}
