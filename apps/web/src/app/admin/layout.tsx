"use client";

import type { ReactNode } from "react";
import { useQuery } from "@tanstack/react-query";
import { templateHas } from "@chowk/shared";
import { AdminShell, type NavItem } from "../../components/admin/admin-shell";
import type { ShopRecord } from "../../lib/admin-types";
import { useAuth } from "../../lib/auth-context";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { authedFetch, isAuthenticated, user, hasPermission } = useAuth();

  const shopQuery = useQuery({
    queryKey: ["admin", "shop"],
    enabled: Boolean(isAuthenticated && user?.shopId && hasPermission("shop-profile:read")),
    queryFn: () => authedFetch<ShopRecord>("shop"),
  });

  const templateType = shopQuery.data?.data.templateType;

  const navItems: NavItem[] = [
    { href: "/admin", label: "Dashboard" },
    { href: "/admin/profile", label: "Profile", permission: "shop-profile:read" },
    ...(templateHas(templateType, "catalog")
      ? [{ href: "/admin/catalog", label: "Catalog", permission: "catalog:read" }]
      : []),
    ...(templateHas(templateType, "tracking")
      ? [
          { href: "/admin/tracking", label: "Tracking", permission: "tracking:read" },
          { href: "/admin/tracking/workflow", label: "Workflow", permission: "tracking:update" },
        ]
      : []),
    ...(templateHas(templateType, "qr") ? [{ href: "/admin/qr", label: "QR Codes" }] : []),
  ];

  return (
    <AdminShell area="admin" title="Shop Admin" navItems={navItems}>
      {children}
    </AdminShell>
  );
}
