import { notFound } from "next/navigation";
import type { ApiResponse, PublicAd, PublicCatalog, PublicShop } from "@chowk/shared";
import { ApiClientError } from "./api-client";

function getApiBase(): string {
  const base = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL;
  if (!base) throw new Error("API_URL or NEXT_PUBLIC_API_URL is not configured");
  return base.replace(/\/$/, "");
}

async function fetchPublic<T>(path: string): Promise<T> {
  const response = await fetch(`${getApiBase()}/${path.replace(/^\//, "")}`, {
    next: { revalidate: 30 },
  });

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
    if (!payload.success) {
      if (payload.error.code === "SHOP_NOT_FOUND") {
        notFound();
      }
      throw new ApiClientError(
        payload.error.code,
        response.status,
        payload.error.details ?? [],
        payload.error.requestId,
        payload.error.message,
      );
    }
    throw new ApiClientError(
      "COMMON_INTERNAL_ERROR",
      response.status,
      [],
      response.headers.get("x-request-id") ?? undefined,
    );
  }

  return payload.data;
}

export async function getPublicShop(slug: string): Promise<PublicShop> {
  return fetchPublic<PublicShop>(`public/shops/${encodeURIComponent(slug)}`);
}

export async function getPublicCatalog(slug: string): Promise<PublicCatalog> {
  return fetchPublic<PublicCatalog>(`public/shops/${encodeURIComponent(slug)}/catalog`);
}

export async function getPublicAds(slug: string): Promise<PublicAd[]> {
  try {
    return await fetchPublic<PublicAd[]>(`public/shops/${encodeURIComponent(slug)}/ads`);
  } catch {
    return [];
  }
}
