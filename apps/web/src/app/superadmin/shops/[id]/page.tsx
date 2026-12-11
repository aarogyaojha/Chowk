"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ShopProfileEditor } from "../../../../components/admin/shop-profile-editor";
import { Badge } from "../../../../components/ui/badge";
import { Button } from "../../../../components/ui/button";
import { EmptyState } from "../../../../components/ui/empty-state";
import { Spinner } from "../../../../components/ui/spinner";
import type { ShopRecord } from "../../../../lib/admin-types";
import { useAuth } from "../../../../lib/auth-context";

export default function SuperadminShopDetailPage() {
  const params = useParams<{ id: string }>();
  const { authedFetch } = useAuth();

  const shopQuery = useQuery({
    queryKey: ["superadmin", "shops", params.id],
    queryFn: () => authedFetch<ShopRecord>(`shops/${params.id}`),
  });

  if (shopQuery.isLoading) {
    return <Spinner label="Loading shop..." />;
  }

  const shop = shopQuery.data?.data;
  if (!shop) {
    return (
      <EmptyState
        title="Shop not found"
        action={
          <Link href="/superadmin/shops">
            <Button variant="secondary">Back to shops</Button>
          </Link>
        }
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">{shop.name.en}</h1>
            <Badge>{shop.templateType}</Badge>
            <Badge variant={shop.status === "ACTIVE" ? "success" : "warning"}>{shop.status}</Badge>
          </div>
          <p className="text-sm text-[var(--text-secondary)]">/{shop.slug}</p>
        </div>

        <div className="flex flex-wrap gap-2">
          <a
            href={`/${shop.slug}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
          >
            View site
          </a>
          <Link href="/superadmin/shops">
            <Button variant="secondary">All shops</Button>
          </Link>
        </div>
      </div>

      <ShopProfileEditor shop={shop} mode="superadmin" />
    </div>
  );
}
