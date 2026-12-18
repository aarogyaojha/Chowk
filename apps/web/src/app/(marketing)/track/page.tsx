import type { Metadata } from "next";
import { ProductPageTemplate } from "../../../components/marketing/product-page-template";
import { SITE } from "../../../content/site";

const product = SITE.products.find((p) => p.slug === "track")!;

export const metadata: Metadata = {
  title: product.title,
  description: product.summary,
  openGraph: {
    title: `${product.title} | Qevyra`,
    description: product.summary,
    images: [{ url: "/og-placeholder.webp", width: 1200, height: 630, alt: product.title }],
  },
};

export default function TrackProductPage() {
  return <ProductPageTemplate product={product} />;
}
