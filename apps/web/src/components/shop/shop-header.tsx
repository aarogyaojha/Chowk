import Link from "next/link";
import type { PublicShop } from "@chowk/shared";
import { Container } from "../ui/container";
import { ThemeToggle } from "../ui/theme-toggle";
import { localized, mapHref, telHref, websiteHref, whatsappHref } from "../../lib/shop-helpers";
import { TEMPLATE_CONFIG } from "./template-config";

export interface ShopHeaderProps {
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

export function ShopHeader({ shop, lang, basePath, extraQuery }: ShopHeaderProps) {
  const name = localized(shop.name, lang);
  const shortDescription = localized(shop.shortDescription, lang);
  const phoneLink = telHref(shop.contact?.phone);
  const locationLink = mapHref(shop.location);
  const websiteLink = websiteHref(shop.social?.website);
  const config = TEMPLATE_CONFIG[shop.templateType];
  const whatsappLink = config.showWhatsappInHeader ? whatsappHref(shop.contact?.whatsapp) : null;

  const otherLanguages = shop.enabledLanguages.filter((code) => code !== lang);
  const nextLang = otherLanguages[0];
  const nextLangLabel = nextLang === "ne" ? "नेपाली" : nextLang === "en" ? "English" : nextLang;

  return (
    <header className="border-b border-border bg-card">
      <Container className="py-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex min-w-0 items-center gap-3">
            {shop.logoUrl ? (
              <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                <img
                  src={shop.logoUrl}
                  alt={`${name} logo`}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}
            <div className="min-w-0">
              <Link
                href={`/${shop.slug}?lang=${lang}`}
                className="inline-flex min-h-11 items-center text-lg font-bold tracking-tight text-foreground hover:underline"
              >
                <span className="truncate">{name}</span>
              </Link>
              {shortDescription ? (
                <p className="text-sm text-muted-foreground">{shortDescription}</p>
              ) : null}
            </div>
          </div>

          <nav aria-label="Shop actions" className="flex flex-wrap items-center gap-2">
            {phoneLink ? (
              <a
                href={phoneLink}
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                {lang === "ne" ? "फोन गर्नुहोस्" : "Call now"}
              </a>
            ) : null}
            {whatsappLink ? (
              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                WhatsApp
              </a>
            ) : null}
            {locationLink ? (
              <a
                href={locationLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                {lang === "ne" ? "ठेगाना हेर्नुहोस्" : "See location"}
              </a>
            ) : null}
            {websiteLink ? (
              <a
                href={websiteLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
              >
                {lang === "ne" ? "वेबसाइट" : "Website"}
              </a>
            ) : null}
            {nextLang ? (
              <Link
                href={buildLangHref(basePath, nextLang, extraQuery)}
                className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg border border-border bg-muted px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent-surface"
              >
                {nextLangLabel}
              </Link>
            ) : null}
            <Link
              href="/login"
              className="inline-flex min-h-11 items-center justify-center rounded-lg border border-border bg-card px-3.5 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-muted"
            >
              {lang === "ne" ? "लगइन" : "Login"}
            </Link>
            <ThemeToggle />
          </nav>
        </div>
      </Container>
    </header>
  );
}
