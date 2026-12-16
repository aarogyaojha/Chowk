"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { templateHas } from "@chowk/shared";
import { TrackingManager } from "../../../components/admin/tracking-manager";
import { Button } from "../../../components/ui/button";
import { EmptyState } from "../../../components/ui/empty-state";
import { Spinner } from "../../../components/ui/spinner";
import type { ShopRecord } from "../../../lib/admin-types";
import { useAuth } from "../../../lib/auth-context";

export default function AdminTrackingPage() {
  const { authedFetch, user, hasPermission } = useAuth();

  const shopQuery = useQuery({
    queryKey: ["admin", "shop"],
    enabled: Boolean(user?.shopId && hasPermission("shop-profile:read")),
    queryFn: () => authedFetch<ShopRecord>("shop"),
  });

  if (shopQuery.isLoading) {
    return <Spinner label="Loading tracking..." />;
  }

  const shop = shopQuery.data?.data;
  if (
    !user?.shopId ||
    !hasPermission("tracking:read") ||
    (shop && !templateHas(shop.templateType, "tracking"))
  ) {
    return (
      <EmptyState
        title="Tracking unavailable"
        description="Tracking is only enabled for TRACKING template shops."
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Tracking</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Manage service jobs and customer tracking codes.
          </p>
        </div>
        {hasPermission("tracking:update") ? (
          <Link href="/admin/tracking/workflow">
            <Button variant="secondary">Edit workflow</Button>
          </Link>
        ) : null}
      </div>

      <TrackingManager shopId={user.shopId} shopSlug={shop?.slug} />
    </div>
  );
}
