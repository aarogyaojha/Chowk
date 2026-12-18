import Link from "next/link";
import type { ReactNode } from "react";

export interface HeroAction {
  label: string;
  href: string;
  external?: boolean;
}

export function PageHero({
  eyebrow,
  headline,
  lead,
  primaryCta,
  secondaryCta,
  badge,
}: {
  eyebrow: string;
  headline: string;
  lead: string;
  primaryCta: HeroAction;
  secondaryCta?: HeroAction;
  badge?: ReactNode;
}) {
  return (
    <section className="mx-auto max-w-[1200px] px-6 pt-14 pb-16 md:px-8 md:pt-20 md:pb-24">
      <div className="max-w-3xl">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <p className="text-sm font-medium tracking-[0.02em] text-primary-text">{eyebrow}</p>
          {badge}
        </div>
        <h1 className="font-heading text-[36px] font-semibold leading-[1.15] text-foreground md:text-[56px]">
          {headline}
        </h1>
        <p className="mt-5 text-base leading-[1.6] text-muted-foreground md:text-[20px]">{lead}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link
            href={primaryCta.href}
            target={primaryCta.external ? "_blank" : undefined}
            rel={primaryCta.external ? "noopener noreferrer" : undefined}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 text-base font-medium text-primary-foreground transition-transform duration-150 hover:bg-primary-hover active:scale-[0.98]"
          >
            {primaryCta.label}
          </Link>
          {secondaryCta ? (
            <Link
              href={secondaryCta.href}
              target={secondaryCta.external ? "_blank" : undefined}
              rel={secondaryCta.external ? "noopener noreferrer" : undefined}
              className="inline-flex min-h-12 items-center justify-center rounded-full border border-input bg-card px-6 text-base font-medium text-foreground transition-transform duration-150 hover:bg-muted active:scale-[0.98]"
            >
              {secondaryCta.label}
            </Link>
          ) : null}
        </div>
      </div>
    </section>
  );
}
