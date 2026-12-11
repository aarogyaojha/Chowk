import { getPublicAds } from "../../lib/public-api";
import { localized } from "../../lib/shop-helpers";
import { Section } from "../ui/section";

export async function AdSlot({ slug, lang }: { slug: string; lang: string }) {
  const ads = await getPublicAds(slug);
  if (ads.length === 0) return null;

  return (
    <Section aria-label={lang === "ne" ? "प्रायोजित विज्ञापन" : "Sponsored ads"}>
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
          Ad
        </p>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ads.slice(0, 3).map((ad, idx) => {
            const title = localized(ad.title, lang);
            return (
              <a
                key={`${ad.linkUrl}-${idx}`}
                href={ad.linkUrl}
                target="_blank"
                rel="sponsored noopener"
                className="group flex flex-col overflow-hidden rounded-xl border border-[var(--border-subtle)] bg-[var(--surface-card)] transition-shadow hover:shadow-md"
              >
                <div className="aspect-[16/10] w-full overflow-hidden bg-[var(--surface-muted)]">
                  <img
                    src={ad.imageUrl}
                    alt={title}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-3">
                  <span className="text-sm font-semibold text-[var(--text-primary)] group-hover:underline">
                    {title}
                  </span>
                  <span className="shrink-0 rounded bg-[var(--surface-muted)] px-2 py-0.5 text-xs font-medium text-[var(--text-secondary)]">
                    Ad
                  </span>
                </div>
              </a>
            );
          })}
        </div>
      </div>
    </Section>
  );
}
