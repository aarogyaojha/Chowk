import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SITE } from "@/content/site";
import { getDemoHref } from "@/content/contact";
import { Reveal } from "@/components/marketing/reveal";
import { CtaBand } from "@/components/marketing/cta-band";

export const metadata: Metadata = {
  title: "About",
  description: SITE.about.intro,
  openGraph: {
    title: "About | Qevyra",
    description: SITE.about.intro,
    images: [{ url: "/og-placeholder.webp", width: 1200, height: 630, alt: "About Qevyra" }],
  },
};

export default function AboutPage() {
  return (
    <>
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
          <Reveal>
            <div className="max-w-3xl">
              <p className="text-sm font-semibold tracking-wide text-[var(--primary-text)]">
                {SITE.about.eyebrow}
              </p>
              <h1 className="mt-3 font-heading text-[36px] leading-[1.15] font-bold tracking-tight text-[var(--foreground)] md:text-[56px]">
                {SITE.about.headline}
              </h1>
              <p className="mt-6 text-lg leading-[1.6] text-[var(--muted-foreground)] md:text-xl">
                {SITE.about.intro}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={getDemoHref()}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-6 py-3 text-base font-medium text-[var(--primary-foreground)] transition-transform duration-150 hover:opacity-95 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
                >
                  {SITE.hero.primaryCta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-[var(--muted)] py-16 md:py-24">
        <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
          <Reveal>
            <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
              <div className="lg:col-span-7">
                <h2 className="font-heading text-[28px] leading-[1.15] font-bold tracking-tight text-[var(--foreground)] md:text-[40px]">
                  {SITE.about.storyTitle}
                </h2>
                <p className="mt-4 text-base leading-[1.6] text-[var(--muted-foreground)] md:text-lg">
                  {SITE.about.storyBody}
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6 lg:col-span-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--placeholder)]">
                  [PLACEHOLDER]
                </p>
                <p className="mt-2 font-heading text-lg font-semibold text-[var(--foreground)]">
                  Team &amp; office photo
                </p>
                <p className="mt-2 text-sm leading-[1.6] text-[var(--muted-foreground)]">
                  [PLACEHOLDER: Add a photo of the Qevyra team or a local partner shop in Nepal once
                  ready.]
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
          <Reveal>
            <h2 className="font-heading text-[28px] leading-[1.15] font-bold tracking-tight text-[var(--foreground)] md:text-[40px]">
              How we work with you
            </h2>
            <div className="mt-10 grid gap-6 md:grid-cols-3">
              {SITE.about.values.map((item) => (
                <div
                  key={item.title}
                  className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6"
                >
                  <h3 className="font-heading text-xl leading-[1.2] font-semibold text-[var(--foreground)]">
                    {item.title}
                  </h3>
                  <p className="mt-3 text-base leading-[1.6] text-[var(--muted-foreground)]">
                    {item.body}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
