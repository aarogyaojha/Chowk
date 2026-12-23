import Link from "next/link";
import { LogIn, MapPin, Phone } from "lucide-react";
import type { PublicShop } from "@chowk/shared";
import { Container } from "../../ui/container";
import { ThemeToggle } from "../../ui/theme-toggle";
import { localized, mapHref, telHref } from "../../../lib/shop-helpers";
import { getShopInitial } from "./brand-icons";

export interface GeneralStoreHeaderProps {
  shop: PublicShop;
  lang: string;
  basePath: string;
  extraQuery?: Record<string, string | undefined>;
}

function buildLangHref(
  basePath: string,
  nextLang: string,
  extraQuery?: Record<string, string | undefined>,
): string {
  const params = new URLSearchParams();
  if (extraQuery) {
    for (const [key, value] of Object.entries(extraQuery)) {
      if (value) params.set(key, value);
    }
  }
  params.set("lang", nextLang);
  return `${basePath}?${params.toString()}`;
}

export function GeneralStoreHeader({ shop, lang, basePath, extraQuery }: GeneralStoreHeaderProps) {
  const name = localized(shop.name, lang);
  const phoneLink = telHref(shop.contact?.phone);
  const locationLink = mapHref(shop.location);
  const otherLang = shop.enabledLanguages.find((code) => code !== lang);
  const nextLangLabel = otherLang === "ne" ? "नेपाली" : otherLang === "en" ? "English" : otherLang;

  return (
    <header className="border-b border-border bg-card">
      <Container className="py-3">
        <div className="flex items-center justify-between gap-2">
          <Link
            href={`/${shop.slug}?lang=${lang}`}
            className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-full pr-2 text-foreground hover:opacity-90"
          >
            {shop.logoUrl ? (
              <span className="h-9 w-9 shrink-0 overflow-hidden rounded-full border border-border bg-muted">
                <img
                  src={shop.logoUrl}
                  alt={`${name} logo`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </span>
            ) : (
              <span
                aria-hidden="true"
                className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-sm font-semibold text-primary-foreground"
              >
                {getShopInitial(name)}
              </span>
            )}
            <span className="truncate text-base font-semibold tracking-tight sm:text-lg">
              {name}
            </span>
          </Link>

          <nav aria-label="Shop actions" className="flex shrink-0 items-center gap-2">
            {phoneLink ? (
              <a
                href={phoneLink}
                className="hidden min-h-11 items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover md:inline-flex"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                <span>{lang === "ne" ? "फोन गर्नुहोस्" : "Call"}</span>
              </a>
            ) : null}
            {locationLink ? (
              <a
                href={locationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden min-h-11 items-center gap-2 rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted md:inline-flex"
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                <span>{lang === "ne" ? "ठेगाना" : "Directions"}</span>
              </a>
            ) : null}
            {otherLang ? (
              <Link
                href={buildLangHref(basePath, otherLang, extraQuery)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                {nextLangLabel}
              </Link>
            ) : null}
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-card px-3.5 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              <span>{lang === "ne" ? "लगइन" : "Login"}</span>
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </Container>
    </header>
  );
}
