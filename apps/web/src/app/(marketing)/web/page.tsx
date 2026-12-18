import { ProductPageTemplate } from "../../../components/marketing/product-page-template";
import { SITE } from "../../../content/site";

const product = SITE.products.find((p) => p.slug === "web")!;

export default function WebProductPage() {
  return <ProductPageTemplate product={product} />;
}
