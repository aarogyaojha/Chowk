import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import type { PublicShop } from "@chowk/shared";
import { buildShopThemeCssVars } from "../../lib/theme";
import { Section } from "../ui/section";
import { AdSlot } from "./ad-slot";
import { ShopCompactHeader } from "./shared/header";
import { MobileStickyActionBar } from "./shared/mobile-sticky-bar";
import { ShopFooter } from "./shop-footer";
import { TrackClient } from "./track-client";

export function TrackView({
  shop,
  lang,
  initialQuery,
}: {
  shop: PublicShop;
  lang: string;
  initialQuery?: string;
}) {
  const themeStyle = buildShopThemeCssVars(shop.themeColor);

  return (
    <div
      data-template={shop.templateType}
      data-org-theme={themeStyle ? "custom" : undefined}
      style={themeStyle}
      className="flex min-h-dvh flex-col bg-background pb-20 text-foreground md:pb-0"
    >
      <ShopCompactHeader
        shop={shop}
        lang={lang}
        basePath={`/${shop.slug}/track`}
        extraQuery={initialQuery ? { q: initialQuery } : undefined}
      />

      <main id="main-content" className="flex-1">
        <Section>
          <div className="mx-auto max-w-xl space-y-6 rounded-2xl border border-border bg-card p-5 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                {lang === "ne" ? "सेवा ट्र्याक गर्नुहोस्" : "Track your service"}
              </h1>
              <Link
                href={`/${shop.slug}?lang=${lang}`}
                className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-border bg-background px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-muted"
              >
                <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                <span>{lang === "ne" ? "फर्कनुहोस्" : "Back to shop"}</span>
              </Link>
            </div>

            <TrackClient
              slug={shop.slug}
              lang={lang}
              initialQuery={initialQuery}
              phone={shop.contact?.phone}
              whatsapp={shop.contact?.whatsapp}
            />
          </div>
        </Section>
        <AdSlot slug={shop.slug} lang={lang} />
      </main>

      <ShopFooter shop={shop} lang={lang} />
      <MobileStickyActionBar shop={shop} lang={lang} />
    </div>
  );
}
