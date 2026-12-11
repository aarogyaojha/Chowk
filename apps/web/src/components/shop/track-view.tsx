import Link from "next/link";
import type { PublicShop } from "@chowk/shared";
import { Section } from "../ui/section";
import { AdSlot } from "./ad-slot";
import { ShopFooter } from "./shop-footer";
import { ShopHeader } from "./shop-header";

export function TrackView({ shop, lang }: { shop: PublicShop; lang: string }) {
  return (
    <div
      data-template={shop.templateType}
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

            <form className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="tracking-query"
                  className="block text-sm font-semibold text-[var(--text-primary)]"
                >
                  {lang === "ne" ? "मोबाइल वा ट्र्याकिङ नम्बर" : "Mobile or tracking number"}
                </label>
                <input
                  id="tracking-query"
                  name="query"
                  type="text"
                  placeholder={
                    lang === "ne" ? "उदाहरण: 9800000000 वा TRK-101" : "e.g. 9800000000 or TRK-101"
                  }
                  className="min-h-11 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--surface-bg)] px-3.5 py-2.5 text-base text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]"
                />
              </div>

              <button
                type="submit"
                disabled
                className="inline-flex min-h-11 w-full cursor-not-allowed items-center justify-center rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-contrast)] opacity-60"
              >
                {lang === "ne" ? "स्थिति जाँच गर्नुहोस्" : "Check status"}
              </button>

              <p
                role="status"
                className="rounded-lg bg-[var(--accent-soft)] px-4 py-3 text-sm font-medium text-[var(--accent-ink)]"
              >
                {lang === "ne" ? "ट्र्याकिङ सेवा छिट्टै सुरु हुँदैछ।" : "Tracking goes live soon"}
              </p>
            </form>
          </div>
        </Section>
        <AdSlot />
      </main>

      <ShopFooter shop={shop} lang={lang} />
    </div>
  );
}
