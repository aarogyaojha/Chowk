"use client";

import { notFound } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { templateHas } from "@chowk/shared";
import { CatalogEditor } from "../../../components/admin/catalog-editor";
import { EmptyState } from "../../../components/ui/empty-state";
import type { ShopRecord } from "../../../lib/admin-types";
import { useAuth } from "../../../lib/auth-context";

export default function AdminCatalogPage() {
  const { authedFetch, user, hasPermission } = useAuth();
  const shopQuery = useQuery({
    queryKey: ["admin", "shop"],
    enabled: Boolean(user?.shopId && hasPermission("shop-profile:read")),
    queryFn: () => authedFetch<ShopRecord>("shop"),
  });

  if (!user?.shopId || !hasPermission("catalog:read")) {
    return <EmptyState title="Catalog access unavailable" />;
  }
  if (shopQuery.data && !templateHas(shopQuery.data.data.templateType, "catalog")) {
    notFound();
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Catalog</h1>
        <p className="text-sm text-[var(--text-secondary)]">Manage your categories and items.</p>
      </div>
      <CatalogEditor shopId={user.shopId} />
    </div>
  );
}
