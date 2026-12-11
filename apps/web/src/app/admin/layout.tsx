"use client";

import type { ReactNode } from "react";
import { AdminShell, type NavItem } from "../../components/admin/admin-shell";

const ADMIN_NAV: NavItem[] = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/profile", label: "Profile", permission: "shop-profile:read" },
  { href: "/admin/catalog", label: "Catalog", permission: "catalog:read" },
];

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminShell area="admin" title="Shop Admin" navItems={ADMIN_NAV}>
      {children}
    </AdminShell>
  );
}
