import { Types } from "mongoose";
import { assertShopAccess } from "./shop-access.helper";
import type { AuthenticatedUser } from "../../auth/auth.types";

const actor = (shopId: string | null) => ({ shopId }) as AuthenticatedUser;
describe("assertShopAccess", () => {
  const own = new Types.ObjectId().toString();
  it("allows platform actors and the actor's own shop", () => {
    expect(() => assertShopAccess(own, actor(null))).not.toThrow();
    expect(() => assertShopAccess(own, actor(own))).not.toThrow();
  });
  it("hides other shops from shop actors", () => {
    expect(() => assertShopAccess(own, actor(new Types.ObjectId().toString()))).toThrow(
      "Shop does not exist",
    );
  });
});
