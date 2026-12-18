"use client";

import { useEffect, useState } from "react";
import { SITE } from "../../content/site";
import { StatusChip } from "./status-chip";

export function TrackingPhoneMockup() {
  const { mockup } = SITE.hero;
  // Default to "Ready for pickup" (index 1) for static/reduced-motion states
  const [index, setIndex] = useState(1);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const intervalId = setInterval(() => {
      setFading(true);
      timeoutId = setTimeout(() => {
        setIndex((prev) => (prev === 0 ? 1 : 0));
        setFading(false);
      }, 150);
    }, 4000);

    return () => {
      clearInterval(intervalId);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  const current = mockup.states[index];

  return (
    <div className="flex justify-center">
      <div
        className="w-[300px] rounded-[36px] border border-border bg-muted p-[14px]"
        aria-label="Live customer order tracking preview"
      >
        <div className="overflow-hidden rounded-[26px] border border-border bg-card">
          <div className="h-2 w-full" style={{ background: "var(--brand-gradient)" }} />
          <div className="p-[22px]">
            <p className="text-[13px] text-muted-foreground">{mockup.businessName}</p>
            <p className="mt-1 font-mono text-sm text-primary-text">{mockup.ticketCode}</p>

            <div
              className={`mt-5 transition-opacity duration-200 ${
                fading ? "opacity-0" : "opacity-100"
              }`}
            >
              <StatusChip
                tone={current.tone}
                label={current.chip}
                withDot
                className="text-[15px]"
              />
              <p className="mt-3.5 font-heading text-[22px] font-semibold leading-[1.15] text-foreground">
                {current.title}
              </p>
              <p className="mt-1.5 text-sm text-muted-foreground">{current.note}</p>
            </div>

            <div className="mt-[22px] flex gap-1.5" aria-hidden="true">
              {mockup.steps.map((step, i) => (
                <div
                  key={step}
                  className={`h-1.5 flex-1 rounded-full transition-colors duration-200 ${
                    i < current.activeSteps ? "bg-primary" : "bg-border"
                  }`}
                />
              ))}
            </div>
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              {mockup.steps.map((step) => (
                <span key={step}>{step}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
