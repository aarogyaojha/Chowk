import Link from "next/link";
import { ShoppingBag, Wrench } from "lucide-react";
import type { PublicCatalogItem, PublicShop } from "@chowk/shared";
import { Container } from "../../ui/container";
import { localized } from "../../../lib/shop-helpers";

export function OurStorySection({
  shop,
  lang,
  catalogItems,
}: {
  shop: PublicShop;
  lang: string;
  catalogItems?: PublicCatalogItem[];
}) {
  const section = shop.ourStorySection;
  if (section && !section.visible) return null;

  const heading = localized(section?.heading, lang) || (lang === "ne" ? "हाम्रो कथा" : "Our story");
  const body = localized(section?.body, lang) || localized(shop.story, lang);
  const defaultBtnLabel =
    shop.templateType === "MENU_QR"
      ? lang === "ne"
        ? "मेनु हेर्नुहोस्"
        : "View menu"
      : shop.templateType === "TRACKING"
        ? lang === "ne"
          ? "मेरो अर्डर ट्र्याक गर्नुहोस्"
          : "Track my order"
        : lang === "ne"
          ? "सामान हेर्नुहोस्"
          : "View items";
  const buttonLabel = localized(section?.buttonLabel, lang) || defaultBtnLabel;
  const buttonHref =
    shop.templateType === "TRACKING"
      ? `/${shop.slug}/track?lang=${lang}`
      : `/${shop.slug}/catalog?lang=${lang}`;

  if (!body && !section?.imageUrl) return null;

  const fallbackThumbnails = (
    catalogItems && catalogItems.length > 0 ? catalogItems : shop.featuredItems
  ).slice(0, 3);

  return (
    <section className="border-y border-border bg-muted/40 py-6 sm:py-8">
      <Container>
        <div className="grid gap-6 md:grid-cols-2 md:items-center md:gap-8">
          <div className="space-y-2">
            <h2 className="text-xl font-semibold text-foreground sm:text-2xl">{heading}</h2>
            {body ? (
              <p className="text-base leading-relaxed text-muted-foreground">{body}</p>
            ) : null}
          </div>

          <div className="space-y-4">
            {section?.imageUrl ? (
              <div className="aspect-[16/10] w-full overflow-hidden rounded-2xl border border-border bg-card">
                <img
                  src={section.imageUrl}
                  alt={heading}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
            ) : fallbackThumbnails.length > 0 ? (
              <div className="grid grid-cols-3 gap-2">
                {fallbackThumbnails.map((item, idx) => (
                  <div
                    key={`${item.sortOrder}-${idx}`}
                    className="aspect-square overflow-hidden rounded-2xl border border-border bg-card"
                  >
                    {item.imageUrl ? (
                      <img
                        src={item.imageUrl}
                        alt={localized(item.name, lang)}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div
                        aria-hidden="true"
                        className="flex h-full w-full items-center justify-center bg-muted text-muted-foreground"
                      >
                        {shop.templateType === "TRACKING" ? (
                          <Wrench className="h-6 w-6" />
                        ) : (
                          <ShoppingBag className="h-6 w-6" />
                        )}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : null}

            <Link
              href={buttonHref}
              className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              {buttonLabel}
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
