import type { PublicShop } from "@chowk/shared";
import { Section } from "../ui/section";
import { localized } from "../../lib/shop-helpers";

export function ShopHero({ shop, lang }: { shop: PublicShop; lang: string }) {
  const name = localized(shop.name, lang);
  const welcome =
    localized(shop.welcome, lang) || (lang === "ne" ? `${name}मा स्वागत छ` : `Welcome to ${name}`);
  const about = localized(shop.about, lang);

  return (
    <Section className="bg-[var(--surface-card)] border-b border-[var(--border-subtle)]">
      <div className="grid gap-6 md:grid-cols-2 md:items-center">
        <div className="space-y-3">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl md:text-4xl">
            {welcome}
          </h1>
          {about ? (
            <p className="text-base leading-relaxed text-[var(--text-secondary)]">{about}</p>
          ) : null}
        </div>
        {shop.heroImageUrl ? (
          <div className="aspect-[12/7] w-full overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--surface-muted)]">
            <img
              src={shop.heroImageUrl}
              alt={name}
              loading="lazy"
              className="h-full w-full object-cover"
            />
          </div>
        ) : null}
      </div>
    </Section>
  );
}
