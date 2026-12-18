import type { Metadata } from "next";
import { CtaBand } from "../../../components/marketing/cta-band";
import { FaqAccordion } from "../../../components/marketing/faq-section";
import { PageHero } from "../../../components/marketing/page-hero";
import { Reveal } from "../../../components/marketing/reveal";
import { TrackingPhoneMockup } from "../../../components/marketing/tracking-phone-mockup";
import { Card } from "../../../components/ui/card";
import { Chip } from "../../../components/ui/chip";
import { Section } from "../../../components/ui/section";
import { getDemoHref, getLiveExampleHref } from "../../../content/contact";
import { SITE } from "../../../content/site";

const { trackPage } = SITE;

export const metadata: Metadata = {
  title: "Qevyra Track",
  description: trackPage.lead,
  openGraph: {
    title: "Qevyra Track | Qevyra",
    description: trackPage.lead,
    images: [{ url: "/og-placeholder.webp", width: 1200, height: 630, alt: "Qevyra Track" }],
  },
};

export default function TrackProductPage() {
  const demoHref = getDemoHref();
  const isExternalDemo = demoHref.startsWith("http");
  const liveExampleHref = getLiveExampleHref();
  const isExternalExample = liveExampleHref.startsWith("http");

  return (
    <>
      <PageHero
        eyebrow={trackPage.eyebrow}
        headline={trackPage.headline}
        lead={trackPage.lead}
        primaryCta={{
          label: trackPage.primaryCta,
          href: demoHref,
          external: isExternalDemo,
        }}
        secondaryCta={{
          label: trackPage.secondaryCta,
          href: liveExampleHref,
          external: isExternalExample,
        }}
      />

      <Section className="bg-muted">
        <Reveal>
          <div className="max-w-3xl">
            <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
              {trackPage.problem.eyebrow}
            </p>
            <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
              {trackPage.problem.headline}
            </h2>
            <p className="mt-4 text-base leading-[1.6] text-muted-foreground md:text-[20px]">
              {trackPage.problem.body}
            </p>
          </div>
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <div>
              <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
                {trackPage.showcase.customerEyebrow}
              </p>
              <h2 className="mb-8 font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
                {trackPage.showcase.customerHeadline}
              </h2>
              <TrackingPhoneMockup />
            </div>

            <div>
              <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
                {trackPage.showcase.teamEyebrow}
              </p>
              <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
                {trackPage.showcase.teamHeadline}
              </h2>
              <div className="mt-8 space-y-6">
                {trackPage.showcase.teamSteps.map((step) => (
                  <Card key={step.number} className="flex gap-4 p-6">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-accent-surface font-heading text-base font-semibold text-primary-text">
                      {step.number}
                    </div>
                    <div>
                      <h3 className="font-heading text-[20px] font-semibold leading-[1.2] text-foreground">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-base leading-[1.6] text-muted-foreground">
                        {step.body}
                      </p>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </Section>

      <Section className="bg-muted">
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {trackPage.benefits.eyebrow}
          </p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {trackPage.benefits.headline}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {trackPage.benefits.cards.map((card) => (
              <Card key={card.title} className="p-7">
                <h3 className="font-heading text-[20px] font-semibold leading-[1.2] text-foreground">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-base leading-[1.6] text-muted-foreground">{card.body}</p>
              </Card>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {trackPage.whoItIsFor.eyebrow}
          </p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {trackPage.whoItIsFor.headline}
          </h2>
          <div className="mt-6 flex flex-wrap gap-2.5">
            {trackPage.whoItIsFor.chips.map((industry) => (
              <Chip key={industry}>{industry}</Chip>
            ))}
          </div>

          <div className="mt-16">
            <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">FAQ</p>
            <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
              Common questions
            </h2>
            <div className="mt-8">
              <FaqAccordion items={trackPage.faq} />
            </div>
          </div>
        </Reveal>
      </Section>

      <CtaBand />
    </>
  );
}
