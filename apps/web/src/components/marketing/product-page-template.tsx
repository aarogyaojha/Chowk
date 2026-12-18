import Link from "next/link";
import { getDemoHref } from "../../content/contact";
import type { ProductContent } from "../../content/site";
import { CtaBand } from "./cta-band";
import { FaqAccordion } from "./faq-section";
import { Reveal } from "./reveal";
import { StatusChip } from "./status-chip";

export function ProductPageTemplate({ product }: { product: ProductContent }) {
  const demoHref = getDemoHref();
  const isExternalDemo = demoHref.startsWith("http");

  return (
    <>
      <section className="mx-auto max-w-[1200px] px-6 pt-14 pb-16 md:px-8 md:pt-20 md:pb-24">
        <div className="max-w-3xl">
          <StatusChip tone={product.tone} label={product.chip} />
          <h1 className="mt-4 font-heading text-[36px] font-semibold leading-[1.15] text-foreground md:text-[56px]">
            {product.headline}
          </h1>
          <p className="mt-5 text-base leading-[1.6] text-muted-foreground md:text-[20px]">
            {product.summary}
          </p>
          <div className="mt-8">
            <Link
              href={demoHref}
              target={isExternalDemo ? "_blank" : undefined}
              rel={isExternalDemo ? "noopener noreferrer" : undefined}
              className="inline-flex min-h-12 items-center justify-center rounded-full bg-primary px-6 text-base font-medium text-primary-foreground transition-transform duration-150 hover:bg-primary-hover active:scale-[0.98]"
            >
              Book a free demo
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-muted">
        <div className="mx-auto max-w-[1200px] px-6 py-16 md:px-8 md:py-24">
          <Reveal>
            <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-border bg-card p-7">
                <p className="mb-2 text-sm font-medium text-primary-text">The problem</p>
                <h2 className="font-heading text-[24px] font-semibold leading-[1.15] text-foreground">
                  {product.problemTitle}
                </h2>
                <p className="mt-3 text-base leading-[1.6] text-muted-foreground">
                  {product.problemBody}
                </p>
              </div>
              <div className="rounded-2xl border border-border bg-card p-7">
                <p className="mb-2 text-sm font-medium text-primary-text">The solution</p>
                <h2 className="font-heading text-[24px] font-semibold leading-[1.15] text-foreground">
                  {product.solutionTitle}
                </h2>
                <p className="mt-3 text-base leading-[1.6] text-muted-foreground">
                  {product.solutionBody}
                </p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1200px] px-6 py-16 md:px-8 md:py-24">
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">Benefits</p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            Built for daily work
          </h2>
          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {product.benefits.map((benefit) => (
              <div key={benefit.title} className="rounded-2xl border border-border bg-card p-7">
                <h3 className="font-heading text-[20px] font-semibold leading-[1.15] text-foreground">
                  {benefit.title}
                </h3>
                <p className="mt-2.5 text-base leading-[1.6] text-muted-foreground">
                  {benefit.body}
                </p>
              </div>
            ))}
          </div>

          <div
            className="mt-12 flex aspect-[16/10] w-full items-center justify-center rounded-2xl border border-dashed border-border bg-muted p-6 text-center"
            role="img"
            aria-label={product.screenshotLabel}
          >
            <p className="text-sm font-medium text-placeholder">{product.screenshotLabel}</p>
          </div>
        </Reveal>
      </section>

      <section className="mx-auto max-w-[1200px] px-6 pb-16 md:px-8 md:pb-24">
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">FAQ</p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            Common questions
          </h2>
          <div className="mt-8">
            <FaqAccordion items={product.faq} />
          </div>
        </Reveal>
      </section>

      <CtaBand />
    </>
  );
}
