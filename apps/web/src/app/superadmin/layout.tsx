"use client";

import type { ReactNode } from "react";
import { AdminShell, type NavItem } from "../../components/admin/admin-shell";

const SUPERADMIN_NAV: NavItem[] = [
  { href: "/superadmin", label: "Dashboard" },
  { href: "/superadmin/shops", label: "Shops", permission: "shops:read" },
  { href: "/superadmin/users", label: "Users", permission: "users:read" },
  { href: "/superadmin/roles", label: "Roles", permission: "roles:read" },
  { href: "/superadmin/ads", label: "Ads", permission: "ads:read" },
  { href: "/superadmin/settings", label: "Settings", permission: "settings:read" },
];

export default function SuperadminLayout({ children }: { children: ReactNode }) {
  return (
    <AdminShell area="superadmin" title="Superadmin" navItems={SUPERADMIN_NAV}>
      {children}
    </AdminShell>
  );
}
