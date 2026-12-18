import type { Metadata } from "next";
import { CtaBand } from "../../../components/marketing/cta-band";
import { PageHero } from "../../../components/marketing/page-hero";
import { Card } from "../../../components/ui/card";
import { Section } from "../../../components/ui/section";
import { SITE } from "../../../content/site";

const { termsPage } = SITE;

export const metadata: Metadata = {
  title: "Terms of Service",
  description: termsPage.lead,
  openGraph: {
    title: "Terms of Service | Qevyra",
    description: termsPage.lead,
    images: [{ url: "/og-placeholder.webp", width: 1200, height: 630, alt: "Qevyra Terms" }],
  },
};

export default function TermsPage() {
  return (
    <>
      <PageHero
        eyebrow={termsPage.eyebrow}
        headline={termsPage.headline}
        lead={termsPage.lead}
        primaryCta={{ label: "Contact us", href: "/contact" }}
      />

      <Section className="bg-muted">
        <div className="max-w-3xl space-y-6">
          {termsPage.sections.map((section) => (
            <Card key={section.title} className="p-7">
              <h2 className="font-heading text-[22px] font-semibold leading-[1.2] text-foreground">
                {section.title}
              </h2>
              <p className="mt-2.5 text-base leading-[1.6] text-muted-foreground">{section.body}</p>
            </Card>
          ))}
        </div>
      </Section>

      <CtaBand />
    </>
  );
}
