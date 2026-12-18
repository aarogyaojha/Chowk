import type { Metadata } from "next";
import Link from "next/link";
import { Mail, MapPin, MessageCircle, ArrowRight } from "lucide-react";
import { SITE } from "@/content/site";
import { CONTACT, getDemoHref } from "@/content/contact";
import { Reveal } from "@/components/marketing/reveal";
import { CtaBand } from "@/components/marketing/cta-band";

export const metadata: Metadata = {
  title: "Contact",
  description: SITE.contactPage.subline,
  openGraph: {
    title: "Contact | Qevyra",
    description: SITE.contactPage.subline,
    images: [{ url: "/og-placeholder.webp", width: 1200, height: 630, alt: "Contact Qevyra" }],
  },
};

export default function ContactPage() {
  return (
    <>
      <section className="py-16 md:py-24">
        <div className="mx-auto max-w-[1200px] px-6 sm:px-8">
          <Reveal>
            <div className="max-w-3xl">
              <p className="text-sm font-semibold tracking-wide text-[var(--primary-text)]">
                {SITE.contactPage.eyebrow}
              </p>
              <h1 className="mt-3 font-heading text-[36px] leading-[1.15] font-bold tracking-tight text-[var(--foreground)] md:text-[56px]">
                {SITE.contactPage.headline}
              </h1>
              <p className="mt-6 text-lg leading-[1.6] text-[var(--muted-foreground)] md:text-xl">
                {SITE.contactPage.subline}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={getDemoHref()}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-[var(--primary)] px-6 py-3 text-base font-medium text-[var(--primary-foreground)] transition-transform duration-150 hover:opacity-95 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ring)]"
                >
                  {SITE.hero.primaryCta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="mt-12 grid gap-6 md:grid-cols-3">
              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--primary-text)]">
                  <MessageCircle className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-heading text-xl font-semibold text-[var(--foreground)]">
                  WhatsApp
                </h2>
                <p className="mt-2 font-mono text-sm text-[var(--muted-foreground)]">
                  {CONTACT.WHATSAPP}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--primary-text)]">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-heading text-xl font-semibold text-[var(--foreground)]">
                  Email
                </h2>
                <p className="mt-2 font-mono text-sm text-[var(--muted-foreground)]">
                  {CONTACT.EMAIL}
                </p>
              </div>

              <div className="rounded-2xl border border-[var(--border)] bg-[var(--card)] p-6">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--primary-text)]">
                  <MapPin className="h-5 w-5" aria-hidden="true" />
                </div>
                <h2 className="mt-4 font-heading text-xl font-semibold text-[var(--foreground)]">
                  Location
                </h2>
                <p className="mt-2 font-mono text-sm text-[var(--muted-foreground)]">
                  {CONTACT.LOCATION}
                </p>
              </div>
            </div>
          </Reveal>

          <Reveal>
            <div className="mt-8 rounded-2xl border border-[var(--border)] bg-[var(--muted)] p-6">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--placeholder)]">
                [PLACEHOLDER]
              </p>
              <p className="mt-2 text-base leading-[1.6] text-[var(--muted-foreground)]">
                [PLACEHOLDER: Direct inquiry form will be added here later. For now, use the Book a
                free demo button or the WhatsApp placeholder above.]
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <CtaBand />
    </>
  );
}
