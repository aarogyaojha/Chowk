import { SITE } from "../../content/site";
import { Reveal } from "./reveal";

export function ProblemSection() {
  const { problem } = SITE;

  return (
    <section className="bg-muted">
      <div className="mx-auto max-w-[1200px] px-6 py-16 md:px-8 md:py-24">
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {problem.eyebrow}
          </p>
          <h2 className="max-w-[640px] font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {problem.headline}
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
            {problem.cards.map((card) => (
              <div key={card.title} className="rounded-2xl border border-border bg-card p-7">
                <h3 className="font-heading text-[20px] font-semibold leading-[1.15] text-foreground">
                  {card.title}
                </h3>
                <p className="mt-2.5 text-base leading-[1.6] text-muted-foreground">{card.body}</p>
              </div>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
