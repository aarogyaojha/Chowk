import Link from "next/link";
import { Container } from "../components/ui/container";
import { ThemeToggle } from "../components/ui/theme-toggle";

const DEMO_SHOPS = [
  { slug: "ram-kirana", name: "Ram's Kirana", template: "GENERAL" },
  { slug: "himal-kitchen", name: "Himal Kitchen", template: "MENU_QR" },
  { slug: "speedy-garage", name: "Speedy Garage", template: "TRACKING" },
];

export default function HomePage() {
  return (
    <main className="flex min-h-dvh items-center bg-[var(--surface-bg)] text-[var(--text-primary)]">
      <Container className="py-12">
        <div className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 sm:p-8">
          <div className="flex items-start justify-between gap-3">
            <div className="space-y-2">
              <h1 className="text-3xl font-bold tracking-tight">Chowk</h1>
              <p className="text-base text-[var(--text-secondary)]">
                Multi-tenant shop site builder for local businesses.
              </p>
            </div>
            <ThemeToggle />
          </div>

          <div className="flex flex-wrap gap-3">
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
            >
              Sign in
            </Link>
          </div>

          <div className="space-y-3 border-t border-[var(--border-subtle)] pt-5">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--text-secondary)]">
              Demo shops
            </h2>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
              {DEMO_SHOPS.map((shop) => (
                <Link
                  key={shop.slug}
                  href={`/${shop.slug}`}
                  className="flex min-h-11 flex-col justify-center rounded-xl border border-[var(--border-subtle)] p-3 hover:bg-[var(--surface-muted)]"
                >
                  <span className="font-semibold">{shop.name}</span>
                  <span className="text-xs text-[var(--text-secondary)]">{shop.template}</span>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </Container>
    </main>
  );
}
