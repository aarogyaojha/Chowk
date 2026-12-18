import type { Metadata } from "next";
import { CtaBand } from "../../../components/marketing/cta-band";
import { FaqAccordion } from "../../../components/marketing/faq-section";
import { PageHero } from "../../../components/marketing/page-hero";
import { Reveal } from "../../../components/marketing/reveal";
import { Card } from "../../../components/ui/card";
import { Chip } from "../../../components/ui/chip";
import { Section } from "../../../components/ui/section";
import { SITE } from "../../../content/site";

const { bookPage } = SITE;

export const metadata: Metadata = {
  title: "Qevyra Book",
  description: bookPage.lead,
  openGraph: {
    title: "Qevyra Book | Qevyra",
    description: bookPage.lead,
    images: [{ url: "/og-placeholder.webp", width: 1200, height: 630, alt: "Qevyra Book" }],
  },
};

export default function BookProductPage() {
  return (
    <>
      <PageHero
        eyebrow={bookPage.eyebrow}
        badge={<Chip variant="primary">{bookPage.badge}</Chip>}
        headline={bookPage.headline}
        lead={bookPage.lead}
        primaryCta={{
          label: bookPage.primaryCta,
          href: "/contact",
        }}
      />

      <Section className="bg-muted">
        <Reveal>
          <div className="max-w-3xl">
            <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
              {bookPage.problem.eyebrow}
            </p>
            <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
              {bookPage.problem.headline}
            </h2>
            <p className="mt-4 text-base leading-[1.6] text-muted-foreground md:text-[20px]">
              {bookPage.problem.body}
            </p>
          </div>
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {bookPage.steps.eyebrow}
          </p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {bookPage.steps.headline}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {bookPage.steps.items.map((step) => (
              <div key={step.number}>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-accent-surface font-heading text-base font-semibold text-primary-text">
                  {step.number}
                </div>
                <h3 className="font-heading text-[22px] font-semibold leading-[1.2] text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-base leading-[1.6] text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section className="bg-muted">
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {bookPage.benefits.eyebrow}
          </p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {bookPage.benefits.headline}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {bookPage.benefits.cards.map((card) => (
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
          <div className="flex flex-wrap gap-2.5">
            {bookPage.chips.map((industry) => (
              <Chip key={industry}>{industry}</Chip>
            ))}
          </div>

          <div className="mt-12">
            <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">FAQ</p>
            <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
              Common questions
            </h2>
            <div className="mt-8">
              <FaqAccordion items={bookPage.faq} />
            </div>
          </div>
        </Reveal>
      </Section>

      <CtaBand />
    </>
  );
}
