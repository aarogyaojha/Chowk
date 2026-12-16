"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { templateHas } from "@chowk/shared";
import { Badge } from "../../components/ui/badge";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Spinner } from "../../components/ui/spinner";
import { useToast } from "../../components/ui/toast";
import type { ShopRecord } from "../../lib/admin-types";
import { useAuth } from "../../lib/auth-context";

export default function AdminDashboardPage() {
  const { authedFetch, hasPermission } = useAuth();
  const { showToast } = useToast();

  const shopQuery = useQuery({
    queryKey: ["admin", "shop"],
    enabled: hasPermission("shop-profile:read"),
    queryFn: () => authedFetch<ShopRecord>("shop"),
  });

  if (shopQuery.isLoading) {
    return <Spinner label="Loading shop..." />;
  }

  const shop = shopQuery.data?.data;
  const publicUrl =
    typeof window !== "undefined" && shop
      ? `${window.location.origin}/${shop.slug}`
      : shop
        ? `/${shop.slug}`
        : "";

  const handleCopy = async () => {
    if (!publicUrl || typeof navigator === "undefined" || !navigator.clipboard) return;
    await navigator.clipboard.writeText(publicUrl);
    showToast("Public URL copied.", "success");
  };

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-2xl font-bold text-[var(--text-primary)]">
            {shop ? shop.name.en : "Shop Dashboard"}
          </h1>
          {shop ? (
            <Badge variant={shop.status === "ACTIVE" ? "success" : "warning"}>{shop.status}</Badge>
          ) : null}
        </div>
        <p className="text-sm text-[var(--text-secondary)]">
          Manage your shop profile and catalog.
        </p>
      </div>

      {shop ? (
        <Card className="space-y-3">
          <p className="text-sm font-medium text-[var(--text-secondary)]">Public URL</p>
          <div className="flex flex-wrap items-center gap-3">
            <code className="rounded-lg bg-[var(--surface-muted)] px-3 py-2 text-sm font-medium text-[var(--text-primary)]">
              {publicUrl}
            </code>
            <Button variant="secondary" onClick={handleCopy}>
              Copy URL
            </Button>
            <a
              href={`/${shop.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
            >
              Open public site
            </a>
          </div>
        </Card>
      ) : null}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {hasPermission("shop-profile:read") ? (
          <Card className="flex flex-col justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold">Shop profile</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Update descriptions, contact details, hours, and images.
              </p>
            </div>
            <div>
              <Link href="/admin/profile">
                <Button>Edit profile</Button>
              </Link>
            </div>
          </Card>
        ) : null}

        {templateHas(shop?.templateType, "catalog") && hasPermission("catalog:read") ? (
          <Card className="flex flex-col justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold">Catalog</h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Organize categories, add items, or bulk upload menu entries.
              </p>
            </div>
            <div>
              <Link href="/admin/catalog">
                <Button>Manage catalog</Button>
              </Link>
            </div>
          </Card>
        ) : null}
      </div>
    </div>
  );
}
