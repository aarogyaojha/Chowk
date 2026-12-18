import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { ContactForm } from "../../../components/marketing/contact-form";
import { CtaBand } from "../../../components/marketing/cta-band";
import { PageHero } from "../../../components/marketing/page-hero";
import { Reveal } from "../../../components/marketing/reveal";
import { Card } from "../../../components/ui/card";
import { Section } from "../../../components/ui/section";
import { CONTACT, getDemoHref } from "../../../content/contact";
import { SITE } from "../../../content/site";

const { contactPage } = SITE;

export const metadata: Metadata = {
  title: "Contact",
  description: contactPage.subline,
  openGraph: {
    title: "Contact | Qevyra",
    description: contactPage.subline,
    images: [{ url: "/og-placeholder.webp", width: 1200, height: 630, alt: "Contact Qevyra" }],
  },
};

export default function ContactPage() {
  const demoHref = getDemoHref();
  const isExternalDemo = demoHref.startsWith("http");

  return (
    <>
      <PageHero
        eyebrow={contactPage.eyebrow}
        headline={contactPage.headline}
        lead={contactPage.subline}
        primaryCta={{
          label: contactPage.whatsappCta,
          href: demoHref,
          external: isExternalDemo,
        }}
      />

      <Section className="bg-muted">
        <Reveal>
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-7">
              <ContactForm />
            </div>

            <div className="lg:col-span-5">
              <Card className="p-7">
                <h2 className="font-heading text-[24px] font-semibold leading-[1.2] text-foreground">
                  {contactPage.directTitle}
                </h2>
                <div className="mt-6">
                  <Link
                    href={demoHref}
                    target={isExternalDemo ? "_blank" : undefined}
                    rel={isExternalDemo ? "noopener noreferrer" : undefined}
                    className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-primary px-6 text-base font-medium text-primary-foreground transition-transform duration-150 hover:bg-primary-hover active:scale-[0.98]"
                  >
                    <MessageCircle className="h-5 w-5" aria-hidden="true" />
                    {contactPage.whatsappCta}
                  </Link>
                </div>

                <dl className="mt-8 space-y-5 border-t border-border pt-6">
                  <div className="flex items-start gap-3">
                    <Mail
                      className="mt-0.5 h-5 w-5 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-sm font-medium text-foreground">Email</dt>
                      <dd className="mt-0.5 text-base text-muted-foreground">{CONTACT.EMAIL}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <MapPin
                      className="mt-0.5 h-5 w-5 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-sm font-medium text-foreground">Location</dt>
                      <dd className="mt-0.5 text-base text-muted-foreground">{CONTACT.LOCATION}</dd>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock
                      className="mt-0.5 h-5 w-5 shrink-0 text-primary-text"
                      aria-hidden="true"
                    />
                    <div>
                      <dt className="text-sm font-medium text-foreground">Hours</dt>
                      <dd className="mt-0.5 text-base text-muted-foreground">{CONTACT.HOURS}</dd>
                    </div>
                  </div>
                </dl>
              </Card>
            </div>
          </div>
        </Reveal>
      </Section>

      <CtaBand />
    </>
  );
}
