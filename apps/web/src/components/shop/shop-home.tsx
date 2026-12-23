import Link from "next/link";
import {
  templateHas,
  type PublicCatalogCategory,
  type PublicCatalogItem,
  type PublicShop,
} from "@chowk/shared";
import { Container } from "../ui/container";
import { Section } from "../ui/section";
import { localized, telHref, whatsappHref } from "../../lib/shop-helpers";
import { buildShopThemeCssVars } from "../../lib/theme";
import { AdSlot } from "./ad-slot";
import { OurStorySection } from "./general-store/our-story";
import { WhatWeDoSection } from "./general-store/what-we-do";
import { ItemCard } from "./item-card";
import { CategoryShortcuts } from "./shared/category-shortcuts";
import { ShopCompactHeader } from "./shared/header";
import { ShopStatusHero } from "./shared/hero";
import { HowTrackingWorksSection } from "./shared/how-tracking-works";
import { ShopItemCard } from "./shared/item-card";
import { MobileStickyActionBar } from "./shared/mobile-sticky-bar";
import { TrackingLookupForm } from "./shared/tracking-lookup-form";
import { ShopFooter } from "./shop-footer";
import { ShopHeader } from "./shop-header";
import { ShopHero } from "./shop-hero";
import { TEMPLATE_CONFIG, pickLabel } from "./template-config";

export function ShopHome({
  shop,
  lang,
  fallbackItems,
  categories,
  catalogItems,
}: {
  shop: PublicShop;
  lang: string;
  fallbackItems?: PublicShop["featuredItems"];
  categories?: PublicCatalogCategory[];
  catalogItems?: PublicCatalogItem[];
}) {
  const config = TEMPLATE_CONFIG[shop.templateType];
  const hasCatalog = templateHas(shop.templateType, "catalog");
  const hasTracking = templateHas(shop.templateType, "tracking");
  const displayedItems = hasCatalog
    ? shop.featuredItems.length > 0
      ? shop.featuredItems
      : (fallbackItems ?? [])
    : [];
  const whatWeDo = localized(shop.whatWeDo, lang);
  const story = localized(shop.story, lang);
  const phoneLink = telHref(shop.contact?.phone);
  const waLink = whatsappHref(shop.contact?.whatsapp);
  const catalogHref = `/${shop.slug}/catalog?lang=${lang}`;

  const whatWeDoSection =
    config.showWhatWeDo && whatWeDo ? (
      <Section key="what-we-do">
        <div className="max-w-3xl space-y-2">
          <h2 className="text-xl font-bold text-foreground sm:text-2xl">
            {lang === "ne" ? "हामी के गर्छौँ" : "What we do"}
          </h2>
          <p className="text-base leading-relaxed text-muted-foreground">{whatWeDo}</p>
        </div>
      </Section>
    ) : null;

  const storySection = story ? (
    <Section key="story" className="bg-card border-y border-border">
      <div className="max-w-3xl space-y-2">
        <h2 className="text-xl font-bold text-foreground sm:text-2xl">
          {lang === "ne" ? "हाम्रो कथा" : "Our story"}
        </h2>
        <p className="text-base leading-relaxed text-muted-foreground">{story}</p>
      </div>
    </Section>
  ) : null;

  const featuredSection =
    hasCatalog && displayedItems.length > 0 ? (
      <Section key="featured">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-foreground sm:text-2xl">
              {pickLabel(config.featuredTitle, lang)}
            </h2>
            <Link
              href={catalogHref}
              className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
            >
              {pickLabel(config.viewCatalogLabel, lang)}
            </Link>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {displayedItems.map((item, idx) => (
              <ItemCard key={`${item.sortOrder}-${idx}`} item={item} lang={lang} />
            ))}
          </div>
        </div>
      </Section>
    ) : null;

  const trackCardSection =
    hasTracking && config.showTrackCard ? (
      <Section key="track-card">
        <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-xl font-bold text-foreground">
              {lang === "ne" ? "आफ्नो सेवा ट्र्याक गर्नुहोस्" : "Track your service"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {lang === "ne"
                ? "मोबाइल वा ट्र्याकिङ नम्बरबाट मर्मतको स्थिति जाँच गर्नुहोस्।"
                : "Check the latest status of your vehicle or repair using your mobile or tracking number."}
            </p>
          </div>
          <Link
            href={`/${shop.slug}/track?lang=${lang}`}
            className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
          >
            {lang === "ne" ? "स्थिति हेर्नुहोस्" : "Track service"}
          </Link>
        </div>
      </Section>
    ) : null;

  const callToBookSection =
    config.showCallToBook && (phoneLink || waLink) ? (
      <Section key="call-to-book">
        <div className="flex flex-col gap-4 rounded-2xl bg-accent-surface p-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1">
            <h2 className="text-lg font-bold text-primary-text">
              {hasCatalog || hasTracking
                ? lang === "ne"
                  ? "बुक गर्न फोन गर्नुहोस्"
                  : "Call to book"
                : lang === "ne"
                  ? "अहिले फोन गर्नुहोस्"
                  : "Call now"}
            </h2>
            <p className="text-sm text-primary-text">
              {lang === "ne"
                ? "समय वा सेवा बुकिङका लागि सिधै सम्पर्क गर्नुहोस्।"
                : "Reach out directly to reserve a table or book a service."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            {phoneLink ? (
              <a
                href={phoneLink}
                className="inline-flex min-h-11 items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary-hover"
              >
                {lang === "ne" ? "अहिले फोन गर्नुहोस्" : "Call now"}
              </a>
            ) : null}
            {waLink ? (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-input bg-card px-5 py-2.5 text-sm font-medium text-primary-text transition-colors hover:bg-muted"
              >
                WhatsApp
              </a>
            ) : null}
          </div>
        </div>
      </Section>
    ) : null;

  const orderedSections =
    shop.templateType === "TRACKING"
      ? [featuredSection, storySection, trackCardSection, callToBookSection]
      : [whatWeDoSection, storySection, featuredSection, callToBookSection];

  const themeStyle = buildShopThemeCssVars(shop.themeColor);
  const isGeneral = shop.templateType === "GENERAL";
  const isMenuQr = shop.templateType === "MENU_QR";
  const isTracking = shop.templateType === "TRACKING";
  const useCompactShell = isGeneral || isMenuQr || isTracking;

  return (
    <div
      data-template={shop.templateType}
      data-org-theme={themeStyle ? "custom" : undefined}
      style={themeStyle}
      className={`flex min-h-dvh flex-col bg-background text-foreground ${useCompactShell ? "pb-20 md:pb-0" : ""}`}
    >
      {useCompactShell ? (
        <ShopCompactHeader shop={shop} lang={lang} basePath={`/${shop.slug}`} />
      ) : (
        <ShopHeader shop={shop} lang={lang} basePath={`/${shop.slug}`} />
      )}
      <main id="main-content" className="flex-1">
        {isGeneral ? (
          <>
            <ShopStatusHero shop={shop} lang={lang} />
            <CategoryShortcuts slug={shop.slug} lang={lang} categories={categories ?? []} />
            {displayedItems.length > 0 ? (
              <section className="py-6 sm:py-8">
                <Container>
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
                        {pickLabel(config.featuredTitle, lang)}
                      </h2>
                      <Link
                        href={catalogHref}
                        className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                      >
                        {pickLabel(config.viewCatalogLabel, lang)}
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                      {displayedItems.map((item, idx) => (
                        <ShopItemCard key={`${item.sortOrder}-${idx}`} item={item} lang={lang} />
                      ))}
                    </div>
                  </div>
                </Container>
              </section>
            ) : null}
            <WhatWeDoSection shop={shop} lang={lang} />
            <OurStorySection shop={shop} lang={lang} catalogItems={catalogItems} />
          </>
        ) : isMenuQr ? (
          <>
            <ShopStatusHero shop={shop} lang={lang} compact fallbackIcon="utensils" />
            <CategoryShortcuts
              slug={shop.slug}
              lang={lang}
              categories={categories ?? []}
              allLabel={lang === "ne" ? "सबै परिकार" : "All dishes"}
            />
            {displayedItems.length > 0 ? (
              <section className="py-6 sm:py-8">
                <Container>
                  <div className="space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <h2 className="text-xl font-semibold text-foreground sm:text-2xl">
                        {pickLabel(config.featuredTitle, lang)}
                      </h2>
                      <Link
                        href={catalogHref}
                        className="inline-flex min-h-11 items-center justify-center rounded-full bg-primary px-5 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary-hover"
                      >
                        {pickLabel(config.viewCatalogLabel, lang)}
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                      {displayedItems.map((item, idx) => (
                        <ShopItemCard
                          key={`${item.sortOrder}-${idx}`}
                          item={item}
                          lang={lang}
                          fallbackIcon="utensils"
                        />
                      ))}
                    </div>
                  </div>
                </Container>
              </section>
            ) : null}
            <WhatWeDoSection shop={shop} lang={lang} />
            <OurStorySection shop={shop} lang={lang} catalogItems={catalogItems} />
          </>
        ) : isTracking ? (
          <>
            <ShopStatusHero shop={shop} lang={lang} fallbackIcon="wrench">
              <TrackingLookupForm
                slug={shop.slug}
                lang={lang}
                phone={shop.contact?.phone}
                location={shop.location}
              />
            </ShopStatusHero>
            <HowTrackingWorksSection shop={shop} lang={lang} />
            <WhatWeDoSection shop={shop} lang={lang} />
            <OurStorySection shop={shop} lang={lang} catalogItems={catalogItems} />
          </>
        ) : (
          <>
            <ShopHero shop={shop} lang={lang} />
            {orderedSections}
            <AdSlot slug={shop.slug} lang={lang} />
          </>
        )}
      </main>
      <ShopFooter shop={shop} lang={lang} />
      {useCompactShell ? <MobileStickyActionBar shop={shop} lang={lang} /> : null}
    </div>
  );
}
