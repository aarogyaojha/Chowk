"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import type { UserDto } from "@chowk/shared";
import { Button } from "../../components/ui/button";
import { Card } from "../../components/ui/card";
import { Spinner } from "../../components/ui/spinner";
import type { ShopRecord } from "../../lib/admin-types";
import { useAuth } from "../../lib/auth-context";

export default function SuperadminDashboardPage() {
  const { authedFetch, hasPermission } = useAuth();
  const canReadShops = hasPermission("shops:read");
  const canCreateShops = hasPermission("shops:create");
  const canReadUsers = hasPermission("users:read");

  const totalShopsQuery = useQuery({
    queryKey: ["superadmin", "shops", "total"],
    enabled: canReadShops,
    queryFn: () => authedFetch<ShopRecord[]>("shops?limit=1"),
  });

  const activeShopsQuery = useQuery({
    queryKey: ["superadmin", "shops", "active"],
    enabled: canReadShops,
    queryFn: () => authedFetch<ShopRecord[]>("shops?status=ACTIVE&limit=1"),
  });

  const pendingUsersQuery = useQuery({
    queryKey: ["superadmin", "users", "pending"],
    enabled: canReadUsers,
    queryFn: () => authedFetch<UserDto[]>("users?status=PENDING&limit=1"),
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Superadmin Dashboard</h1>
          <p className="text-sm text-muted-foreground">Platform overview and quick actions.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {canReadShops ? (
            <Link href="/superadmin/shops">
              <Button variant="secondary">Manage shops</Button>
            </Link>
          ) : null}
          {canCreateShops ? (
            <Link href="/superadmin/shops/new">
              <Button>New shop</Button>
            </Link>
          ) : null}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">Total shops</p>
          {totalShopsQuery.isLoading ? (
            <Spinner label="Loading" />
          ) : (
            <p className="text-3xl font-bold text-foreground">
              {canReadShops ? (totalShopsQuery.data?.meta?.total ?? 0) : "—"}
            </p>
          )}
        </Card>

        <Card className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">Active shops</p>
          {activeShopsQuery.isLoading ? (
            <Spinner label="Loading" />
          ) : (
            <p className="text-3xl font-bold text-foreground">
              {canReadShops ? (activeShopsQuery.data?.meta?.total ?? 0) : "—"}
            </p>
          )}
        </Card>

        <Card className="space-y-1">
          <p className="text-sm font-medium text-muted-foreground">Pending users</p>
          {pendingUsersQuery.isLoading ? (
            <Spinner label="Loading" />
          ) : (
            <p className="text-3xl font-bold text-foreground">
              {canReadUsers ? (pendingUsersQuery.data?.meta?.total ?? 0) : "—"}
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
