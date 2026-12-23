import Link from "next/link";
import {
  Car,
  Coffee,
  Gauge,
  ShieldCheck,
  ShoppingBag,
  SprayCan,
  Utensils,
  Wheat,
  Wrench,
} from "lucide-react";
import { templateHas, type PublicShop } from "@chowk/shared";
import { Container } from "../../ui/container";
import { localized } from "../../../lib/shop-helpers";

function ExampleIcon({ icon }: { icon?: string }) {
  switch (icon) {
    case "wheat":
      return <Wheat className="h-5 w-5" aria-hidden="true" />;
    case "coffee":
      return <Coffee className="h-5 w-5" aria-hidden="true" />;
    case "spray-can":
      return <SprayCan className="h-5 w-5" aria-hidden="true" />;
    case "utensils":
      return <Utensils className="h-5 w-5" aria-hidden="true" />;
    case "wrench":
      return <Wrench className="h-5 w-5" aria-hidden="true" />;
    case "car":
      return <Car className="h-5 w-5" aria-hidden="true" />;
    case "gauge":
      return <Gauge className="h-5 w-5" aria-hidden="true" />;
    case "shield-check":
      return <ShieldCheck className="h-5 w-5" aria-hidden="true" />;
    default:
      return <ShoppingBag className="h-5 w-5" aria-hidden="true" />;
  }
}

export function WhatWeDoSection({ shop, lang }: { shop: PublicShop; lang: string }) {
  const section = shop.whatWeDoSection;
  if (section && !section.visible) return null;

  const heading =
    localized(section?.heading, lang) || (lang === "ne" ? "हामी के गर्छौँ" : "What we do");
  const body = localized(section?.body, lang) || localized(shop.whatWeDo, lang);
  const examples = (section?.examples ?? [])
    .filter((ex) => ex.visible)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 3);

  if (!body && examples.length === 0) return null;

  return (
    <section className="py-6 sm:py-8">
      <Container>
        <div className="grid gap-6 md:grid-cols-2 md:items-start md:gap-8">
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-foreground sm:text-2xl">{heading}</h2>
            {body ? (
              <p className="text-base leading-relaxed text-muted-foreground">{body}</p>
            ) : null}
          </div>

          {examples.length > 0 ? (
            <div className="space-y-3">
              {examples.map((ex, idx) => {
                const title = localized(ex.title, lang);
                const subtitle = localized(ex.subtitle, lang);
                const content = (
                  <>
                    {ex.imageUrl ? (
                      <span className="h-12 w-12 shrink-0 overflow-hidden rounded-[10px] border border-border bg-muted">
                        <img
                          src={ex.imageUrl}
                          alt={title}
                          loading="lazy"
                          className="h-full w-full object-cover"
                        />
                      </span>
                    ) : (
                      <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-[10px] bg-accent-surface text-primary-text">
                        <ExampleIcon icon={ex.icon} />
                      </span>
                    )}
                    <div className="min-w-0 flex-1">
                      <p className="text-base font-semibold text-foreground">{title}</p>
                      {subtitle ? (
                        <p className="truncate text-sm text-muted-foreground">{subtitle}</p>
                      ) : null}
                    </div>
                  </>
                );

                if (ex.categoryId) {
                  const href = templateHas(shop.templateType, "catalog")
                    ? `/${shop.slug}/catalog?lang=${lang}#cat-${ex.categoryId}`
                    : `/${shop.slug}/track?lang=${lang}`;
                  return (
                    <Link
                      key={`${ex.sortOrder}-${idx}`}
                      href={href}
                      className="flex min-h-11 items-center gap-3 rounded-2xl border border-border bg-card p-3 transition-colors hover:border-primary"
                    >
                      {content}
                    </Link>
                  );
                }

                return (
                  <div
                    key={`${ex.sortOrder}-${idx}`}
                    className="flex min-h-11 items-center gap-3 rounded-2xl border border-border bg-card p-3"
                  >
                    {content}
                  </div>
                );
              })}
            </div>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
