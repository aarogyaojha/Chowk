import Link from "next/link";
import type { PublicCatalogCategory } from "@chowk/shared";
import { Container } from "../../ui/container";
import { localized } from "../../../lib/shop-helpers";

export function CategoryShortcuts({
  slug,
  lang,
  categories,
  allLabel,
}: {
  slug: string;
  lang: string;
  categories: PublicCatalogCategory[];
  allLabel?: string;
}) {
  if (categories.length === 0) return null;

  return (
    <section
      aria-label={lang === "ne" ? "श्रेणीहरू" : "Categories"}
      className="border-b border-border bg-background py-4 sm:py-5"
    >
      <Container>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <Link
            href={`/${slug}/catalog?lang=${lang}`}
            className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border bg-accent-surface px-4 py-2 text-sm font-medium text-primary-text transition-colors hover:border-primary"
          >
            {allLabel ?? (lang === "ne" ? "सबै सामान" : "All items")}
          </Link>
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/${slug}/catalog?lang=${lang}#cat-${cat.id}`}
              className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-border bg-card px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary hover:bg-accent-surface hover:text-primary-text"
            >
              {localized(cat.name, lang)}
            </Link>
          ))}
        </div>
      </Container>
    </section>
  );
}
