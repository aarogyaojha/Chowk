import type { Metadata } from "next";
import { MapPin } from "lucide-react";
import { CtaBand } from "../../../components/marketing/cta-band";
import { PageHero } from "../../../components/marketing/page-hero";
import { Reveal } from "../../../components/marketing/reveal";
import { Card } from "../../../components/ui/card";
import { Chip } from "../../../components/ui/chip";
import { Section } from "../../../components/ui/section";
import { CONTACT, getDemoHref } from "../../../content/contact";
import { SITE } from "../../../content/site";

const { about } = SITE;

export const metadata: Metadata = {
  title: "About",
  description: about.intro,
  openGraph: {
    title: "About | Qevyra",
    description: about.intro,
    images: [{ url: "/og-placeholder.webp", width: 1200, height: 630, alt: "About Qevyra" }],
  },
};

export default function AboutPage() {
  const demoHref = getDemoHref();
  const isExternalDemo = demoHref.startsWith("http");

  return (
    <>
      <PageHero
        eyebrow={about.eyebrow}
        headline={about.headline}
        lead={about.intro}
        primaryCta={{
          label: about.primaryCta,
          href: demoHref,
          external: isExternalDemo,
        }}
      />

      <Section className="bg-muted">
        <Reveal>
          <div className="grid gap-10 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
                {about.storyTitle}
              </h2>
              <p className="mt-4 text-base leading-[1.6] text-muted-foreground md:text-[20px]">
                {about.storyBody}
              </p>
              <div className="mt-6">
                <Chip>
                  <MapPin className="mr-1.5 h-4 w-4 text-primary-text" aria-hidden="true" />
                  {about.locationLabel} {CONTACT.LOCATION}
                </Chip>
              </div>
            </div>

            <Card className="p-7 lg:col-span-5">
              <p className="text-xs font-semibold tracking-wider text-placeholder uppercase">
                [PLACEHOLDER]
              </p>
              <div
                className="mt-3 flex aspect-[16/10] w-full items-center justify-center rounded-xl border border-dashed border-border bg-muted p-4 text-center"
                role="img"
                aria-label="Team and office photo placeholder"
              >
                <span className="text-sm font-medium text-placeholder">
                  [PLACEHOLDER: Team photo]
                </span>
              </div>
            </Card>
          </div>
        </Reveal>
      </Section>

      <Section>
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {about.valuesEyebrow}
          </p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {about.valuesHeadline}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {about.values.map((item) => (
              <Card key={item.title} className="p-7">
                <h3 className="font-heading text-[20px] font-semibold leading-[1.2] text-foreground">
                  {item.title}
                </h3>
                <p className="mt-2.5 text-base leading-[1.6] text-muted-foreground">{item.body}</p>
              </Card>
            ))}
          </div>
        </Reveal>
      </Section>

      <Section className="bg-muted">
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {about.teamEyebrow}
          </p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {about.teamHeadline}
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {about.team.map((member, index) => (
              <Card key={`${member.name}-${index}`} className="p-7">
                <div
                  className="flex aspect-square w-full items-center justify-center rounded-xl border border-dashed border-border bg-muted p-4 text-center"
                  role="img"
                  aria-label={`Team member ${index + 1} photo placeholder`}
                >
                  <span className="text-sm font-medium text-placeholder">[PLACEHOLDER: Photo]</span>
                </div>
                <h3 className="mt-4 font-heading text-[20px] font-semibold leading-[1.2] text-foreground">
                  {member.name}
                </h3>
                <p className="mt-1 text-base text-muted-foreground">{member.role}</p>
              </Card>
            ))}
          </div>
        </Reveal>
      </Section>

      <CtaBand />
    </>
  );
}
