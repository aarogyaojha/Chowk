"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { useAuth } from "../../lib/auth-context";
import { Button } from "../ui/button";
import { Spinner } from "../ui/spinner";
import { ThemeToggle } from "../ui/theme-toggle";

export interface NavItem {
  href: string;
  label: string;
  permission?: string;
}

export function AdminShell({
  area,
  title,
  navItems,
  children,
}: {
  area: "superadmin" | "admin";
  title: string;
  navItems: NavItem[];
  children: ReactNode;
}) {
  const { user, isLoading, isAuthenticated, hasPermission, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    if (isLoading) return;
    if (!isAuthenticated || !user) {
      router.replace("/login");
      return;
    }
    if (area === "superadmin" && user.shopId !== null) {
      router.replace("/admin");
    } else if (area === "admin" && user.shopId === null) {
      router.replace("/superadmin");
    }
  }, [area, isAuthenticated, isLoading, router, user]);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  if (isLoading || !isAuthenticated || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--surface-bg)]">
        <Spinner label="Loading workspace..." />
      </div>
    );
  }

  if (
    (area === "superadmin" && user.shopId !== null) ||
    (area === "admin" && user.shopId === null)
  ) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-[var(--surface-bg)]">
        <Spinner label="Redirecting..." />
      </div>
    );
  }

  const visibleNav = navItems.filter((item) => !item.permission || hasPermission(item.permission));

  const handleLogout = async () => {
    await logout();
    router.replace("/login");
  };

  const navList = (
    <nav aria-label={`${title} navigation`} className="flex flex-col gap-1 p-3">
      {visibleNav.map((item) => {
        const active =
          item.href === `/${area}`
            ? pathname === item.href
            : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <Link
            key={item.href}
            href={item.href}
            className={`inline-flex min-h-11 items-center rounded-lg px-3.5 py-2 text-sm font-semibold transition-colors ${
              active
                ? "bg-[var(--accent-soft)] text-[var(--accent-ink)]"
                : "text-[var(--text-secondary)] hover:bg-[var(--surface-muted)] hover:text-[var(--text-primary)]"
            }`}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--surface-bg)] text-[var(--text-primary)] md:flex-row">
      <aside className="hidden w-64 shrink-0 border-r border-[var(--border-subtle)] bg-[var(--surface-card)] md:flex md:flex-col">
        <div className="border-b border-[var(--border-subtle)] px-5 py-4">
          <p className="text-lg font-bold tracking-tight">Chowk</p>
          <p className="text-xs font-medium text-[var(--text-secondary)]">{title}</p>
        </div>
        {navList}
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/40"
            onClick={() => setDrawerOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-50 flex w-64 max-w-[80vw] flex-col bg-[var(--surface-card)] shadow-xl">
            <div className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
              <div>
                <p className="text-base font-bold">Chowk</p>
                <p className="text-xs text-[var(--text-secondary)]">{title}</p>
              </div>
              <Button variant="ghost" onClick={() => setDrawerOpen(false)} aria-label="Close menu">
                Close
              </Button>
            </div>
            {navList}
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] bg-[var(--surface-card)] px-4 py-3 sm:px-6">
          <div className="flex items-center gap-2">
            <Button
              variant="secondary"
              className="md:hidden"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation menu"
            >
              Menu
            </Button>
            <span className="text-sm font-semibold text-[var(--text-secondary)] md:hidden">
              {title}
            </span>
          </div>
          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <span className="truncate text-sm font-medium text-[var(--text-primary)]">
              {user.name}
            </span>
            <Button variant="secondary" onClick={handleLogout}>
              Log out
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
