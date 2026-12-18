import { ProductPageTemplate } from "../../../components/marketing/product-page-template";
import { SITE } from "../../../content/site";

const product = SITE.products.find((p) => p.slug === "menu")!;

export default function MenuProductPage() {
  return <ProductPageTemplate product={product} />;
}
