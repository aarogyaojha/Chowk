"use client";

import { ChevronDown } from "lucide-react";
import { useId, useState } from "react";
import { SITE } from "../../content/site";
import { Reveal } from "./reveal";

export function FaqAccordion({
  items,
}: {
  items: ReadonlyArray<{ question: string; answer: string }>;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const baseId = useId();

  return (
    <div className="max-w-[780px]">
      {items.map((item, idx) => {
        const isOpen = openIndex === idx;
        const panelId = `${baseId}-panel-${idx}`;
        const buttonId = `${baseId}-btn-${idx}`;

        return (
          <div key={item.question} className="border-t border-border">
            <h3 className="font-heading text-[19px] font-semibold leading-[1.3]">
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className="flex min-h-12 w-full items-center justify-between gap-4 py-5 text-left text-foreground transition-colors hover:text-primary-text"
              >
                <span>{item.question}</span>
                <ChevronDown
                  className={`h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>
            </h3>
            <div
              id={panelId}
              role="region"
              aria-labelledby={buttonId}
              hidden={!isOpen}
              className="pb-5 text-base leading-[1.6] text-muted-foreground"
            >
              {item.answer}
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function FaqSection() {
  const { faq } = SITE;

  return (
    <section id="faq" className="scroll-mt-20">
      <div className="mx-auto max-w-[1200px] px-6 py-16 md:px-8 md:py-24">
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {faq.eyebrow}
          </p>
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {faq.headline}
          </h2>
          <div className="mt-8">
            <FaqAccordion items={faq.items} />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
