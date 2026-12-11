import { formatPrice, localized } from "../../lib/shop-helpers";

export interface ItemCardData {
  name: Record<string, string>;
  description?: Record<string, string>;
  price?: number;
  imageUrl?: string;
  tags: string[];
}

export function ItemCard({ item, lang }: { item: ItemCardData; lang: string }) {
  const title = localized(item.name, lang);
  const description = localized(item.description, lang);
  const priceLabel = formatPrice(item.price);

  return (
    <article className="flex flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] shadow-xs">
      {item.imageUrl ? (
        <div className="aspect-[4/3] w-full overflow-hidden bg-[var(--surface-muted)]">
          <img
            src={item.imageUrl}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover"
          />
        </div>
      ) : null}
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-base font-semibold leading-snug text-[var(--text-primary)]">
            {title}
          </h3>
          {priceLabel ? (
            <span className="shrink-0 text-sm font-semibold text-[var(--accent-ink)]">
              {priceLabel}
            </span>
          ) : null}
        </div>
        {description ? (
          <p className="text-sm leading-relaxed text-[var(--text-secondary)]">{description}</p>
        ) : null}
        {item.tags.length > 0 ? (
          <div className="mt-auto flex flex-wrap gap-1.5 pt-1">
            {item.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-xs font-medium text-[var(--accent-ink)]"
              >
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </div>
    </article>
  );
}
