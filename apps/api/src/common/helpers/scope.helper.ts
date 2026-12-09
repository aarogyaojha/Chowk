import { AppException } from "../app-exception";
import type { AuthenticatedUser } from "../../auth/auth.types";

export function assertSameShopOrPlatform(
  actor: AuthenticatedUser,
  targetShopId: string | null,
): void {
  if (actor.shopId !== null && actor.shopId !== targetShopId) {
    throw new AppException("AUTH_FORBIDDEN");
  }
}

export function resolveScopedShopId(
  actor: AuthenticatedUser,
  requestedShopId?: string | null,
): string | null {
  if (actor.shopId !== null) {
    return actor.shopId;
  }
  return requestedShopId ?? null;
}
