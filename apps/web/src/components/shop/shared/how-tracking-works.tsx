import type { HowTrackingStep, PublicShop } from "@chowk/shared";
import { localized } from "../../../lib/shop-helpers";
import { Container } from "../../ui/container";

const DEFAULT_STEPS: HowTrackingStep[] = [
  {
    visible: true,
    sortOrder: 0,
    title: {
      en: "Drop off & get a code",
      ne: "सवारी बुझाउनुहोस् र कोड लिनुहोस्",
    },
    subtitle: {
      en: "Share your phone number to receive a tracking code.",
      ne: "ट्र्याकिङ कोड पाउन आफ्नो फोन नम्बर दिनुहोस्।",
    },
  },
  {
    visible: true,
    sortOrder: 1,
    title: {
      en: "Live workshop updates",
      ne: "कार्यशालाबाट प्रत्यक्ष अपडेट",
    },
    subtitle: {
      en: "Our team updates each step as your work progresses.",
      ne: "काम अगाडि बढ्दै जाँदा हाम्रो टोलीले प्रत्येक चरण अपडेट गर्छ।",
    },
  },
  {
    visible: true,
    sortOrder: 2,
    title: {
      en: "Pick up when ready",
      ne: "तयार भएपछि लिनुहोस्",
    },
    subtitle: {
      en: "Check status anytime by code or phone, then call or visit.",
      ne: "कोड वा फोनबाट जुनसुकै बेला स्थिति जाँच गरी आउनुहोस्।",
    },
  },
];

export function HowTrackingWorksSection({ shop, lang }: { shop: PublicShop; lang: string }) {
  const section = shop.howTrackingWorksSection;
  if (section && !section.visible) return null;

  const heading =
    localized(section?.heading, lang) ||
    (lang === "ne" ? "ट्र्याकिङ कसरी काम गर्छ" : "How tracking works");
  const configured = (section?.steps ?? [])
    .filter((step) => step.visible)
    .sort((a, b) => a.sortOrder - b.sortOrder)
    .slice(0, 3);
  const steps = configured.length > 0 ? configured : DEFAULT_STEPS;

  return (
    <section className="border-b border-border bg-muted/40 py-6 sm:py-8">
      <Container>
        <div className="space-y-4">
          <h2 className="text-xl font-semibold text-foreground sm:text-2xl">{heading}</h2>
          <div className="grid grid-cols-1 gap-3 sm:gap-4 md:grid-cols-3">
            {steps.map((step, idx) => (
              <div
                key={`${step.sortOrder}-${idx}`}
                className="flex items-start gap-3 rounded-2xl border border-border bg-card p-4"
              >
                <span
                  aria-hidden="true"
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent-surface text-sm font-semibold text-primary-text"
                >
                  {idx + 1}
                </span>
                <div className="min-w-0 space-y-1">
                  <h3 className="text-base font-semibold leading-snug text-foreground">
                    {localized(step.title, lang)}
                  </h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {localized(step.subtitle, lang)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
