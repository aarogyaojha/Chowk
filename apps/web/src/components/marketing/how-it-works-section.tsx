import { SITE } from "../../content/site";
import { Reveal } from "./reveal";

export function HowItWorksSection() {
  const { howItWorks } = SITE;

  return (
    <section id="how-it-works" className="scroll-mt-20 bg-muted">
      <div className="mx-auto max-w-[1200px] px-6 py-16 md:px-8 md:py-24">
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {howItWorks.eyebrow}
          </p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {howItWorks.headline}
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {howItWorks.steps.map((step) => (
              <div key={step.number}>
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-accent-surface font-heading text-base font-semibold text-primary-text">
                  {step.number}
                </div>
                <h3 className="font-heading text-[22px] font-semibold leading-[1.15] text-foreground">
                  {step.title}
                </h3>
                <p className="mt-2.5 text-base leading-[1.6] text-muted-foreground">{step.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-wrap gap-2.5">
            {howItWorks.industries.map((industry) => (
              <span
                key={industry}
                className="inline-flex items-center rounded-full border border-border bg-card px-3.5 py-1.5 text-sm font-medium text-foreground"
              >
                {industry}
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
