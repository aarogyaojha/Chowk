import Link from "next/link";
import { getDemoHref } from "../../content/contact";
import { SITE } from "../../content/site";
import { Reveal } from "./reveal";

export function CtaBand() {
  const { finalCta } = SITE;
  const demoHref = getDemoHref();
  const isExternalDemo = demoHref.startsWith("http");

  return (
    <section className="mx-auto max-w-[1200px] px-6 pb-16 md:px-8 md:pb-24">
      <Reveal>
        <div
          className="rounded-3xl px-6 py-14 text-center text-white md:px-12 md:py-[72px]"
          style={{ background: "var(--brand-gradient)" }}
        >
          <h2 className="font-heading text-[28px] font-semibold leading-[1.15] text-white md:text-[40px]">
            {finalCta.headline}
          </h2>
          <p className="mt-3.5 text-lg leading-[1.6] text-white/90">{finalCta.subline}</p>
          <Link
            href={demoHref}
            target={isExternalDemo ? "_blank" : undefined}
            rel={isExternalDemo ? "noopener noreferrer" : undefined}
            className="mt-8 inline-flex min-h-12 items-center justify-center rounded-full bg-white px-6 text-base font-medium text-[#4F2FE0] transition-transform duration-150 hover:bg-white/95 active:scale-[0.98]"
          >
            {finalCta.buttonLabel}
          </Link>
        </div>
      </Reveal>
    </section>
  );
}
