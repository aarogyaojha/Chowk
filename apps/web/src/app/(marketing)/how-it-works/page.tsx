import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "../../../components/marketing/cta-band";
import { HowItWorksSection } from "../../../components/marketing/how-it-works-section";
import { ProductsSection } from "../../../components/marketing/products-section";
import { getDemoHref } from "../../../content/contact";
import { SITE } from "../../../content/site";

export const metadata: Metadata = {
  title: "How it works",
  description:
    "We build and set up your site, you share a link or QR, and customers help themselves. No app to download.",
  openGraph: {
    title: "How it works | Qevyra",
    description:
      "We build and set up your site, you share a link or QR, and customers help themselves.",
    images: [{ url: "/og-placeholder.webp", width: 1200, height: 630, alt: "How Qevyra works" }],
  },
};

export default function HowItWorksPage() {
  const demoHref = getDemoHref();
  const isExternalDemo = demoHref.startsWith("http");

  return (
    <>
      <section className="mx-auto max-w-[1200px] px-6 pt-14 pb-16 md:px-8 md:pt-20 md:pb-24">
        <div className="max-w-3xl">
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {SITE.howItWorks.eyebrow}
          </p>
          <h1 className="font-heading text-[36px] font-semibold leading-[1.15] text-foreground md:text-[56px]">
            {SITE.howItWorks.headline}
          </h1>
          <p className="mt-5 text-base leading-[1.6] text-muted-foreground md:text-[20px]">
            {SITE.hero.subline}
          </p>
          <div className="mt-8">
            <Link
              href={demoHref}
              target={isExternalDemo ? "_blank" : undefined}
              rel={isExternalDemo ? "noopener noreferrer" : undefined}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 text-base font-medium text-primary-foreground transition-transform duration-150 hover:bg-primary-hover active:scale-[0.98]"
            >
              {SITE.nav.ctaLabel}
            </Link>
          </div>
        </div>
      </section>
      <HowItWorksSection />
      <ProductsSection />
      <CtaBand />
    </>
  );
}
