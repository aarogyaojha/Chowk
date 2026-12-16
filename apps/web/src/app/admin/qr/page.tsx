"use client";

import { useQuery } from "@tanstack/react-query";
import { templateHas } from "@chowk/shared";
import { QrGenerator } from "../../../components/admin/qr-generator";
import { EmptyState } from "../../../components/ui/empty-state";
import { Spinner } from "../../../components/ui/spinner";
import type { ShopRecord } from "../../../lib/admin-types";
import { useAuth } from "../../../lib/auth-context";

export default function AdminQrPage() {
  const { authedFetch, user, hasPermission } = useAuth();

  const shopQuery = useQuery({
    queryKey: ["admin", "shop"],
    enabled: Boolean(user?.shopId && hasPermission("shop-profile:read")),
    queryFn: () => authedFetch<ShopRecord>("shop"),
  });

  if (shopQuery.isLoading) {
    return <Spinner label="Loading QR generator..." />;
  }

  const shop = shopQuery.data?.data;
  if (!shop || !templateHas(shop.templateType, "qr")) {
    return (
      <EmptyState
        title="QR codes unavailable"
        description="QR codes are available for MENU_QR template shops."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="no-print">
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">Table QR Codes</h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Generate and print QR codes for your restaurant tables.
        </p>
      </div>

      <QrGenerator slug={shop.slug} shopName={shop.name.en} />
    </div>
  );
}
