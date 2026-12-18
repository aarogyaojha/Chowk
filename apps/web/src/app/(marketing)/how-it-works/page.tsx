import type { Metadata } from "next";
import { CtaBand } from "../../../components/marketing/cta-band";
import { PageHero } from "../../../components/marketing/page-hero";
import { Reveal } from "../../../components/marketing/reveal";
import { Card } from "../../../components/ui/card";
import { Chip } from "../../../components/ui/chip";
import { Section } from "../../../components/ui/section";
import { getDemoHref } from "../../../content/contact";
import { SITE } from "../../../content/site";

const { howItWorksPage } = SITE;

export const metadata: Metadata = {
  title: "How it works",
  description: howItWorksPage.lead,
  openGraph: {
    title: "How it works | Qevyra",
    description: howItWorksPage.lead,
    images: [{ url: "/og-placeholder.webp", width: 1200, height: 630, alt: "How Qevyra works" }],
  },
};

export default function HowItWorksPage() {
  const demoHref = getDemoHref();
  const isExternalDemo = demoHref.startsWith("http");

  return (
    <>
      <PageHero
        eyebrow={howItWorksPage.eyebrow}
        headline={howItWorksPage.headline}
        lead={howItWorksPage.lead}
        primaryCta={{
          label: howItWorksPage.primaryCta,
          href: demoHref,
          external: isExternalDemo,
        }}
      />

      <Section className="bg-muted">
        <Reveal>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {howItWorksPage.steps.map((step) => (
              <Card key={step.number} className="p-7">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-accent-surface font-heading text-base font-semibold text-primary-text">
                  {step.number}
                </div>
                <h2 className="font-heading text-[22px] font-semibold leading-[1.2] text-foreground">
                  {step.title}
                </h2>
                <p className="mt-2.5 text-base leading-[1.6] text-muted-foreground">{step.body}</p>
              </Card>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {howItWorksPage.timeline.eyebrow}
          </p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {howItWorksPage.timeline.headline}
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {howItWorksPage.timeline.items.map((item) => (
              <Card key={item.stage} className="flex flex-col justify-between p-7">
                <div>
                  <Chip variant="primary">{item.timing}</Chip>
                  <h3 className="mt-4 font-heading text-[20px] font-semibold leading-[1.2] text-foreground">
                    {item.stage}
                  </h3>
                  <p className="mt-2.5 text-base leading-[1.6] text-muted-foreground">
                    {item.body}
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </Reveal>
      </Section>

      <CtaBand />
    </>
  );
}
