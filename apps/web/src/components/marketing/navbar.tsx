"use client";

import { Menu, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { getDemoHref } from "../../content/contact";
import { SITE } from "../../content/site";
import { ThemeToggle } from "../ui/theme-toggle";
import { Logo } from "./logo";

export function Navbar() {
  const [open, setOpen] = useState(false);
  const demoHref = getDemoHref();
  const isExternalDemo = demoHref.startsWith("http");

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-[72px] max-w-[1200px] items-center justify-between gap-4 px-6 md:px-8">
        <Link
          href="/"
          className="inline-flex min-h-11 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-ring"
        >
          <Logo size="md" />
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-8 md:flex">
          {SITE.nav.links.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex min-h-11 items-center text-[15px] font-medium text-foreground transition-colors duration-150 hover:text-primary-text"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <ThemeToggle />
          <Link
            href={demoHref}
            target={isExternalDemo ? "_blank" : undefined}
            rel={isExternalDemo ? "noopener noreferrer" : undefined}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 text-[15px] font-medium text-primary-foreground transition-transform duration-150 hover:bg-primary-hover active:scale-[0.98]"
          >
            {SITE.nav.ctaLabel}
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            aria-controls="mobile-nav-sheet"
            aria-label={open ? "Close menu" : "Open menu"}
            className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card text-foreground transition-transform duration-150 hover:bg-muted active:scale-[0.98]"
          >
            {open ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <div
          id="mobile-nav-sheet"
          className="border-t border-border bg-background px-6 py-4 md:hidden"
        >
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {SITE.nav.links.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-11 items-center rounded-xl px-3 text-base font-medium text-foreground transition-colors hover:bg-muted hover:text-primary-text"
              >
                {item.label}
              </Link>
            ))}
            <div className="pt-3">
              <Link
                href={demoHref}
                target={isExternalDemo ? "_blank" : undefined}
                rel={isExternalDemo ? "noopener noreferrer" : undefined}
                onClick={() => setOpen(false)}
                className="inline-flex min-h-12 w-full items-center justify-center rounded-full bg-primary px-6 text-base font-medium text-primary-foreground transition-transform duration-150 hover:bg-primary-hover active:scale-[0.98]"
              >
                {SITE.nav.ctaLabel}
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
