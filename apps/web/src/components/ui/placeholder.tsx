import { Section } from "./section";
import { HomeButton } from "./home-button";
const cards = ["One", "Two", "Three"];
export function Placeholder({ title }: { title: string }) {
  return (
    <Section>
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-3xl font-semibold leading-tight sm:text-4xl">{title}</h1>
        <HomeButton />
      </header>
      <p className="mt-4 text-base">Chowk page placeholder.</p>
      <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {cards.map((card) => (
          <article key={card} className="min-w-0 rounded border p-5">
            <h2 className="text-xl font-medium">Sample {card}</h2>
            <p className="mt-2 break-words">Responsive placeholder content.</p>
          </article>
        ))}
      </div>
    </Section>
  );
}
