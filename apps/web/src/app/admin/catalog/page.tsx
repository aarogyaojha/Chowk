"use client";

import { CatalogEditor } from "../../../components/admin/catalog-editor";
import { EmptyState } from "../../../components/ui/empty-state";
import { useAuth } from "../../../lib/auth-context";

export default function AdminCatalogPage() {
  const { user, hasPermission } = useAuth();

  if (!user?.shopId || !hasPermission("catalog:read")) {
    return <EmptyState title="Catalog access unavailable" />;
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
