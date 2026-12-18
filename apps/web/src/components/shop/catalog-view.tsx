import Link from "next/link";
import type { PublicCatalog, PublicShop } from "@chowk/shared";
import { Container } from "../ui/container";
import { Section } from "../ui/section";
import { groupItemsByCategory, localized, telHref } from "../../lib/shop-helpers";
import { buildShopThemeStyle } from "../../lib/theme";
import { AdSlot } from "./ad-slot";
import { ItemCard } from "./item-card";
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

  return (
    <div
      data-template={shop.templateType}
      style={buildShopThemeStyle(shop.themeColor)}
      className="flex min-h-dvh flex-col bg-[var(--surface-bg)] text-[var(--text-primary)]"
    >
      <ShopHeader
        shop={shop}
        lang={lang}
        basePath={`/${shop.slug}/catalog`}
        extraQuery={table ? { table } : undefined}
      />

      <main id="main-content" className="flex-1">
        <div className="border-b border-[var(--border-subtle)] bg-[var(--surface-card)]">
          <Container className="py-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <h1 className="text-2xl font-bold text-[var(--text-primary)] sm:text-3xl">
                  {title}
                </h1>
                {shop.templateType === "MENU_QR" && table ? (
                  <span className="inline-flex min-h-8 items-center rounded-full bg-[var(--accent-soft)] px-3 py-1 text-sm font-semibold text-[var(--accent-ink)]">
                    {lang === "ne" ? `टेबल ${table}` : `Table ${table}`}
                  </span>
                ) : null}
              </div>
              <Link
                href={`/${shop.slug}?lang=${lang}`}
                className="inline-flex min-h-11 items-center rounded-lg border border-[var(--border-subtle)] px-4 py-2 text-sm font-semibold text-[var(--text-primary)] hover:bg-[var(--surface-muted)]"
              >
                {lang === "ne" ? "पसलमा फर्कनुहोस्" : "Back to shop"}
              </Link>
            </div>

            {shop.templateType === "MENU_QR" ? (
              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[var(--accent-soft)] px-4 py-3 text-sm font-medium text-[var(--accent-ink)]">
                <span>
                  {lang === "ne"
                    ? "मेनु हेर्न मात्र मिल्छ, बुक गर्न फोन गर्नुहोस्"
                    : "Viewing menu only, call to book"}
                </span>
                {phoneLink ? (
                  <a
                    href={phoneLink}
                    className="inline-flex min-h-11 items-center rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--accent-contrast)] hover:bg-[var(--accent-hover)]"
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
              className="sticky top-0 z-10 border-b border-[var(--border-subtle)] bg-[var(--surface-card)]/95 backdrop-blur"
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
                        className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-[var(--border-subtle)] bg-[var(--surface-muted)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] transition-colors hover:bg-[var(--accent-soft)] hover:text-[var(--accent-ink)]"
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
                    <h2 className="text-xl font-bold text-[var(--text-primary)]">{label}</h2>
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
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-card)] p-8 text-center">
              <p className="text-base font-medium text-[var(--text-secondary)]">
                {lang === "ne" ? "अहिले कुनै सामग्री उपलब्ध छैन।" : "No items are listed yet."}
              </p>
            </div>
          </Section>
        )}

        <AdSlot slug={shop.slug} lang={lang} />
      </main>

      <ShopFooter shop={shop} lang={lang} />
    </div>
  );
}
