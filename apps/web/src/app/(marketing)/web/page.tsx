import type { Metadata } from "next";
import { CtaBand } from "../../../components/marketing/cta-band";
import { FaqAccordion } from "../../../components/marketing/faq-section";
import { PageHero } from "../../../components/marketing/page-hero";
import { Reveal } from "../../../components/marketing/reveal";
import { Card } from "../../../components/ui/card";
import { Section } from "../../../components/ui/section";
import { getDemoHref } from "../../../content/contact";
import { SITE } from "../../../content/site";

const { webPage } = SITE;

export const metadata: Metadata = {
  title: "Qevyra Web",
  description: webPage.lead,
  openGraph: {
    title: "Qevyra Web | Qevyra",
    description: webPage.lead,
    images: [{ url: "/og-placeholder.webp", width: 1200, height: 630, alt: "Qevyra Web" }],
  },
};

export default function WebProductPage() {
  const demoHref = getDemoHref();
  const isExternalDemo = demoHref.startsWith("http");

  return (
    <>
      <PageHero
        eyebrow={webPage.eyebrow}
        headline={webPage.headline}
        lead={webPage.lead}
        primaryCta={{
          label: webPage.primaryCta,
          href: demoHref,
          external: isExternalDemo,
        }}
        secondaryCta={{
          label: webPage.secondaryCta,
          href: "/how-it-works",
        }}
      />

      <Section className="bg-muted">
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {webPage.whatYouGet.eyebrow}
          </p>
          <h2 className="max-w-[640px] font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {webPage.whatYouGet.headline}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {webPage.whatYouGet.cards.map((card) => (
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
            {webPage.process.eyebrow}
          </p>
          <h2 className="max-w-[640px] font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {webPage.process.headline}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {webPage.process.steps.map((step) => (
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
            {webPage.work.eyebrow}
          </p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {webPage.work.headline}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {webPage.work.cards.map((item) => (
              <Card key={item.title} className="p-7">
                <p className="text-xs font-semibold tracking-wider text-placeholder uppercase">
                  {item.tag}
                </p>
                <div
                  className="mt-3 flex aspect-[16/10] w-full items-center justify-center rounded-xl border border-dashed border-border bg-muted p-4 text-center"
                  role="img"
                  aria-label={item.title}
                >
                  <span className="text-sm font-medium text-placeholder">[PLACEHOLDER]</span>
                </div>
                <h3 className="mt-4 font-heading text-[20px] font-semibold leading-[1.2] text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2 text-base leading-[1.6] text-muted-foreground">{item.body}</p>
              </Card>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">FAQ</p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            Common questions
          </h2>
          <div className="mt-8">
            <FaqAccordion items={webPage.faq} />
          </div>
        </Reveal>
      </Section>

      <CtaBand />
    </>
  );
}
