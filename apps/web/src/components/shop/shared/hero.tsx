import type { ReactNode } from "react";
import Link from "next/link";
import { MapPin, Store, Utensils, Wrench } from "lucide-react";
import type { PublicShop } from "@chowk/shared";
import { Badge } from "../../ui/badge";
import { Container } from "../../ui/container";
import { getHoursStatusSummary, localized } from "../../../lib/shop-helpers";

export function ShopStatusHero({
  shop,
  lang,
  compact = false,
  fallbackIcon = "store",
  ctaHref,
  ctaLabel,
  children,
}: {
  shop: PublicShop;
  lang: string;
  compact?: boolean;
  fallbackIcon?: "store" | "utensils" | "wrench";
  ctaHref?: string;
  ctaLabel?: string;
  children?: ReactNode;
}) {
  const name = localized(shop.name, lang);
  const tagline = localized(shop.shortDescription, lang) || localized(shop.about, lang);
  const address = localized(shop.location?.address, lang);
  const hoursStatus = getHoursStatusSummary(shop.openingHours, lang);
  const FallbackIcon =
    fallbackIcon === "utensils" ? Utensils : fallbackIcon === "wrench" ? Wrench : Store;

  return (
    <section
      className={`border-b border-border bg-card ${compact ? "py-4 sm:py-6" : "py-6 sm:py-8"}`}
    >
      <Container>
        <div className="grid gap-5 md:grid-cols-2 md:items-center md:gap-8">
          <div className="space-y-3">
            <Badge variant={hoursStatus.isOpen ? "gs-open" : "gs-closed"}>
              {hoursStatus.label}
            </Badge>
            <h1 className="text-2xl leading-tight font-semibold tracking-tight text-foreground sm:text-3xl">
              {name}
            </h1>
            {tagline ? (
              <p className="text-base leading-relaxed text-muted-foreground">{tagline}</p>
            ) : null}
            {address ? (
              <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 shrink-0 text-primary-text" aria-hidden="true" />
                <span>{address}</span>
              </p>
            ) : null}
            {ctaHref && ctaLabel ? (
              <div className="pt-1">
                <Link
                  href={ctaHref}
                  className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                >
                  {ctaLabel}
                </Link>
              </div>
            ) : null}
            {children}
          </div>

          {shop.heroImageUrl ? (
            <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-muted">
              <img
                src={shop.heroImageUrl}
                alt={name}
                loading="lazy"
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <div
              aria-hidden="true"
              className="flex aspect-[16/10] w-full flex-col items-center justify-center gap-2 rounded-2xl border border-border bg-muted text-muted-foreground"
            >
              <FallbackIcon className="h-10 w-10" />
              <span className="text-sm font-medium">{name}</span>
            </div>
          )}
        </div>
      </Container>
    </section>
  );
}
