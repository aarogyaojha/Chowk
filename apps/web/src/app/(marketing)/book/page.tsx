import { ProductPageTemplate } from "../../../components/marketing/product-page-template";
import { SITE } from "../../../content/site";

const product = SITE.products.find((p) => p.slug === "book")!;

export default function BookProductPage() {
  return <ProductPageTemplate product={product} />;
}
