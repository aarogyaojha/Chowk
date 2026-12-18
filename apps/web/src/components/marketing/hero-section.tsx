import Link from "next/link";
import { getDemoHref } from "../../content/contact";
import { SITE } from "../../content/site";
import { TrackingPhoneMockup } from "./tracking-phone-mockup";

export function HeroSection() {
  const { hero } = SITE;
  const demoHref = getDemoHref();
  const isExternalDemo = demoHref.startsWith("http");

  return (
    <section className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-12 px-6 pt-14 pb-16 md:px-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16 lg:pt-20 lg:pb-24">
      <div>
        <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
          {hero.eyebrow}
        </p>
        <h1 className="font-heading text-[36px] font-semibold leading-[1.15] text-foreground md:text-[56px]">
          {hero.headline}
        </h1>
        <p className="mt-6 max-w-[520px] text-base leading-[1.6] text-muted-foreground md:text-[20px]">
          {hero.subline}
        </p>

        <div className="mt-9 flex flex-wrap gap-3">
          <Link
            href={demoHref}
            target={isExternalDemo ? "_blank" : undefined}
            rel={isExternalDemo ? "noopener noreferrer" : undefined}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 text-base font-medium text-primary-foreground transition-transform duration-150 hover:bg-primary-hover active:scale-[0.98]"
          >
            {hero.primaryCta}
          </Link>
          <Link
            href={hero.secondaryHref}
            className="inline-flex min-h-12 items-center justify-center rounded-full border border-input bg-card px-6 text-base font-medium text-foreground transition-transform duration-150 hover:bg-muted active:scale-[0.98]"
          >
            {hero.secondaryCta}
          </Link>
        </div>

        <p className="mt-5 text-sm text-muted-foreground">{hero.note}</p>
      </div>

      <TrackingPhoneMockup />
    </section>
  );
}
