import Link from "next/link";
import type { PublicShop } from "@chowk/shared";
import { Section } from "../ui/section";
import { ShopFooter } from "./shop-footer";
import { ShopHeader } from "./shop-header";
import { TrackClient } from "./track-client";
import { buildShopThemeStyle } from "../../lib/theme";

export function TrackView({ shop, lang }: { shop: PublicShop; lang: string }) {
  return (
    <div
      data-template={shop.templateType}
      style={buildShopThemeStyle(shop.themeColor)}
      className="flex min-h-dvh flex-col bg-[var(--surface-bg)] text-[var(--text-primary)]"
    >
      <ShopHeader shop={shop} lang={lang} basePath={`/${shop.slug}/track`} />

      <main id="main-content" className="flex-1">
        <Section>
          <div className="mx-auto max-w-xl space-y-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h1 className="text-2xl font-bold text-[var(--text-primary)]">
                {lang === "ne" ? "सेवा ट्र्याक गर्नुहोस्" : "Track your service"}
              </h1>
              <Link
                href={`/${shop.slug}?lang=${lang}`}
                className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
              >
                {lang === "ne" ? "फर्कनुहोस्" : "Back to shop"}
              </Link>
            </div>

            <TrackClient slug={shop.slug} lang={lang} />
          </div>
        </Section>
      </main>

      <ShopFooter shop={shop} lang={lang} />
    </div>
  );
}
