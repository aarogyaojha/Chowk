import Link from "next/link";
import { SITE } from "../../content/site";
import { Reveal } from "./reveal";
import { StatusChip } from "./status-chip";

export function ProductsSection() {
  const { productsSection, products } = SITE;

  return (
    <section id="products" className="scroll-mt-20">
      <div className="mx-auto max-w-[1200px] px-6 py-16 md:px-8 md:py-24">
        <Reveal>
          <p className="mb-3 text-sm font-medium tracking-[0.02em] text-primary-text">
            {productsSection.eyebrow}
          </p>
          <h2 className="max-w-[640px] font-heading text-[28px] font-semibold leading-[1.15] text-foreground md:text-[40px]">
            {productsSection.headline}
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <Link
                key={product.slug}
                href={`/${product.slug}`}
                className="group flex flex-col rounded-2xl border border-border bg-card p-7 transition-colors duration-150 hover:border-ring"
              >
                <div>
                  <StatusChip tone={product.tone} label={product.chip} />
                </div>
                <h3 className="mt-4 font-heading text-[20px] font-semibold leading-[1.15] text-foreground group-hover:text-primary-text">
                  {product.title}
                </h3>
                <p className="mt-2.5 text-[15px] leading-[1.6] text-muted-foreground">
                  {product.summary}
                </p>
              </Link>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
