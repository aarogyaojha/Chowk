import type { Metadata } from "next";
import { QrCode } from "lucide-react";
import { CtaBand } from "../../../components/marketing/cta-band";
import { FaqAccordion } from "../../../components/marketing/faq-section";
import { PageHero } from "../../../components/marketing/page-hero";
import { Reveal } from "../../../components/marketing/reveal";
import { Card } from "../../../components/ui/card";
import { Chip } from "../../../components/ui/chip";
import { Section } from "../../../components/ui/section";
import { SITE } from "../../../content/site";

const { menuPage } = SITE;

export const metadata: Metadata = {
  title: "Qevyra Menu",
  description: menuPage.lead,
  openGraph: {
    title: "Qevyra Menu | Qevyra",
    description: menuPage.lead,
    images: [{ url: "/og-placeholder.webp", width: 1200, height: 630, alt: "Qevyra Menu" }],
  },
};

export default function MenuProductPage() {
  return (
    <>
      <PageHero
        eyebrow={menuPage.eyebrow}
        badge={<Chip variant="primary">{menuPage.badge}</Chip>}
        headline={menuPage.headline}
        lead={menuPage.lead}
        primaryCta={{
          label: menuPage.primaryCta,
          href: "/contact",
        }}
      />

      <Section className="bg-muted">
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {menuPage.steps.eyebrow}
          </p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {menuPage.steps.headline}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {menuPage.steps.items.map((step) => (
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

      <Section>
        <Reveal>
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-5">
              <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
                {menuPage.qrMockup.eyebrow}
              </p>
              <h2 className="mb-6 font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
                {menuPage.qrMockup.headline}
              </h2>
              <Card className="mx-auto max-w-xs p-7 text-center lg:mx-0">
                <Chip variant="primary">{menuPage.qrMockup.tableLabel}</Chip>
                <p className="mt-4 font-heading text-[20px] font-semibold text-foreground">
                  {menuPage.qrMockup.shopName}
                </p>
                <div className="mx-auto my-5 flex h-36 w-36 items-center justify-center rounded-2xl border border-border bg-muted">
                  <QrCode className="h-24 w-24 text-foreground" aria-hidden="true" />
                </div>
                <p className="text-sm text-muted-foreground">{menuPage.qrMockup.hint}</p>
              </Card>
            </div>

            <div className="lg:col-span-7">
              <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
                {menuPage.benefits.eyebrow}
              </p>
              <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
                {menuPage.benefits.headline}
              </h2>
              <div className="mt-8 space-y-5">
                {menuPage.benefits.cards.map((card) => (
                  <Card key={card.title} className="p-6">
                    <h3 className="font-heading text-[20px] font-semibold leading-[1.2] text-foreground">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-base leading-[1.6] text-muted-foreground">
                      {card.body}
                    </p>
                  </Card>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </Section>

      <Section className="bg-muted">
        <Reveal>
          <div className="flex flex-wrap gap-2.5">
            {menuPage.chips.map((industry) => (
              <Chip key={industry}>{industry}</Chip>
            ))}
          </div>

          <div className="mt-12">
            <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">FAQ</p>
            <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
              Common questions
            </h2>
            <div className="mt-8">
              <FaqAccordion items={menuPage.faq} />
            </div>
          </div>
        </Reveal>
      </Section>

      <CtaBand />
    </>
  );
}
