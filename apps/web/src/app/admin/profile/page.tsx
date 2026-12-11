"use client";

import { useQuery } from "@tanstack/react-query";
import { ShopProfileEditor } from "../../../components/admin/shop-profile-editor";
import { EmptyState } from "../../../components/ui/empty-state";
import { Spinner } from "../../../components/ui/spinner";
import type { ShopRecord } from "../../../lib/admin-types";
import { useAuth } from "../../../lib/auth-context";

export default function AdminProfilePage() {
  const { authedFetch, hasPermission } = useAuth();

  const shopQuery = useQuery({
    queryKey: ["admin", "shop"],
    enabled: hasPermission("shop-profile:read"),
    queryFn: () => authedFetch<ShopRecord>("shop"),
  });

  if (shopQuery.isLoading) {
    return <Spinner label="Loading shop profile..." />;
  }

  const shop = shopQuery.data?.data;
  if (!shop) {
    return <EmptyState title="Shop profile unavailable" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Shop Profile</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Update public text, contact details, opening hours, and images.
        </p>
      </div>
      <ShopProfileEditor shop={shop} mode="admin" />
    </div>
  );
}
