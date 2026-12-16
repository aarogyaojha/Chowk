"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { templateHas } from "@chowk/shared";
import { TrackingWorkflowEditor } from "../../../../components/admin/tracking-workflow-editor";
import { Button } from "../../../../components/ui/button";
import { EmptyState } from "../../../../components/ui/empty-state";
import { Spinner } from "../../../../components/ui/spinner";
import type { ShopRecord } from "../../../../lib/admin-types";
import { useAuth } from "../../../../lib/auth-context";

export default function AdminTrackingWorkflowPage() {
  const { authedFetch, user, hasPermission } = useAuth();

  const shopQuery = useQuery({
    queryKey: ["admin", "shop"],
    enabled: Boolean(user?.shopId && hasPermission("shop-profile:read")),
    queryFn: () => authedFetch<ShopRecord>("shop"),
  });

  if (shopQuery.isLoading) {
    return <Spinner label="Loading workflow..." />;
  }

  const shop = shopQuery.data?.data;
  if (
    !user?.shopId ||
    !hasPermission("tracking:read") ||
    (shop && !templateHas(shop.templateType, "tracking"))
  ) {
    return <EmptyState title="Workflow unavailable" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">Tracking Workflow</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Configure the steps shown on your public tracking page.
          </p>
        </div>
        <Link href="/admin/tracking">
          <Button variant="secondary">Back to jobs</Button>
        </Link>
      </div>

      <TrackingWorkflowEditor shopId={user.shopId} />
    </div>
  );
}
