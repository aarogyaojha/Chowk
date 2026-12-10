import type { AuthenticatedUser } from "../../auth/auth.types";
import { AppException } from "../app-exception";

export function assertShopAccess(shopId: string, actor: AuthenticatedUser): void {
  if (actor.shopId !== null && actor.shopId !== shopId) throw new AppException("SHOP_NOT_FOUND");
}
