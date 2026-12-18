import { ProductPageTemplate } from "../../../components/marketing/product-page-template";
import { SITE } from "../../../content/site";

const product = SITE.products.find((p) => p.slug === "track")!;

export default function TrackProductPage() {
  return <ProductPageTemplate product={product} />;
}
