import Link from "next/link";
import type { PublicCatalog, PublicShop } from "@chowk/shared";
import { Container } from "../ui/container";
import { Section } from "../ui/section";
import { groupItemsByCategory, localized, telHref } from "../../lib/shop-helpers";
import { buildShopThemeCssVars } from "../../lib/theme";
import { AdSlot } from "./ad-slot";
import { ItemCard } from "./item-card";
import { ShopCatalogView } from "./shared/catalog-view";
import { ShopCompactHeader } from "./shared/header";
import { MobileStickyActionBar } from "./shared/mobile-sticky-bar";
import { ShopFooter } from "./shop-footer";
import { ShopHeader } from "./shop-header";
import { TEMPLATE_CONFIG, pickLabel } from "./template-config";

export function CatalogView({
  shop,
  catalog,
  lang,
  table,
}: {
  shop: PublicShop;
  catalog: PublicCatalog;
  lang: string;
  table?: string;
}) {
  const config = TEMPLATE_CONFIG[shop.templateType];
  const title = pickLabel(config.catalogLabel, lang);
  const groups = groupItemsByCategory(catalog.categories, catalog.items);
  const phoneLink = telHref(shop.contact?.phone);

  const themeStyle = buildShopThemeCssVars(shop.themeColor);
  const useCompactShell = shop.templateType === "GENERAL" || shop.templateType === "MENU_QR";

  return (
    <div
      data-template={shop.templateType}
      data-org-theme={themeStyle ? "custom" : undefined}
      style={themeStyle}
      className={`flex min-h-dvh flex-col bg-background text-foreground ${useCompactShell ? "pb-20 md:pb-0" : ""}`}
    >
      {useCompactShell ? (
        <ShopCompactHeader
          shop={shop}
          lang={lang}
          basePath={`/${shop.slug}/catalog`}
          extraQuery={table ? { table } : undefined}
        />
      ) : (
        <ShopHeader
          shop={shop}
          lang={lang}
          basePath={`/${shop.slug}/catalog`}
          extraQuery={table ? { table } : undefined}
        />
      )}

      <main id="main-content" className="flex-1">
        {useCompactShell ? (
          <>
            <ShopCatalogView shop={shop} catalog={catalog} lang={lang} table={table} />
            <AdSlot slug={shop.slug} lang={lang} />
          </>
        ) : (
          <>
            <div className="border-b border-border bg-card">
              <Container className="py-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-2xl font-bold text-foreground sm:text-3xl">{title}</h1>
                    {shop.templateType === "MENU_QR" && table ? (
                      <span className="inline-flex min-h-8 items-center rounded-full bg-accent-surface px-3 py-1 text-sm font-semibold text-primary-text">
                        {lang === "ne" ? `टेबल ${table}` : `Table ${table}`}
                      </span>
                    ) : null}
                  </div>
                  <Link
                    href={`/${shop.slug}?lang=${lang}`}
                    className="inline-flex min-h-11 items-center rounded-lg border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted"
                  >
                    {lang === "ne" ? "पसलमा फर्कनुहोस्" : "Back to shop"}
                  </Link>
                </div>

                {shop.templateType === "MENU_QR" ? (
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-accent-surface px-4 py-3 text-sm font-medium text-primary-text">
                    <span>
                      {lang === "ne"
                        ? "मेनु हेर्न मात्र मिल्छ, बुक गर्न फोन गर्नुहोस्"
                        : "Viewing menu only, call to book"}
                    </span>
                    {phoneLink ? (
                      <a
                        href={phoneLink}
                        className="inline-flex min-h-11 items-center rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:bg-primary-hover"
                      >
                        {lang === "ne" ? "फोन गर्नुहोस्" : "Call to book"}
                      </a>
                    ) : null}
                  </div>
                ) : null}
              </Container>
            </div>

            {groups.length > 0 ? (
              <>
                <nav
                  aria-label={lang === "ne" ? "श्रेणीहरू" : "Categories"}
                  className="sticky top-0 z-10 border-b border-border bg-card/95 backdrop-blur"
                >
                  <Container className="py-2">
                    <div className="flex gap-2 overflow-x-auto pb-1">
                      {groups.map((group) => {
                        const id = group.category ? `cat-${group.category.id}` : "cat-other";
                        const label = group.category
                          ? localized(group.category.name, lang)
                          : lang === "ne"
                            ? "अन्य"
                            : "Other";
                        return (
                          <a
                            key={id}
                            href={`#${id}`}
                            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border bg-muted px-4 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent-surface hover:text-primary-text"
                          >
                            {label}
                          </a>
                        );
                      })}
                    </div>
                  </Container>
                </nav>

                {groups.map((group) => {
                  const id = group.category ? `cat-${group.category.id}` : "cat-other";
                  const label = group.category
                    ? localized(group.category.name, lang)
                    : lang === "ne"
                      ? "अन्य"
                      : "Other";
                  return (
                    <Section key={id} id={id} className="scroll-mt-20">
                      <div className="space-y-4">
                        <h2 className="text-xl font-bold text-foreground">{label}</h2>
                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                          {group.items.map((item) => (
                            <ItemCard key={item.id} item={item} lang={lang} />
                          ))}
                        </div>
                      </div>
                    </Section>
                  );
                })}
              </>
            ) : (
              <Section>
                <div className="rounded-2xl border border-border bg-card p-8 text-center">
                  <p className="text-base font-medium text-muted-foreground">
                    {lang === "ne" ? "अहिले कुनै सामग्री उपलब्ध छैन।" : "No items are listed yet."}
                  </p>
                </div>
              </Section>
            )}

            <AdSlot slug={shop.slug} lang={lang} />
          </>
        )}
      </main>

      <ShopFooter shop={shop} lang={lang} />
      {useCompactShell ? <MobileStickyActionBar shop={shop} lang={lang} /> : null}
    </div>
  );
}
