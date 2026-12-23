import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { templateHas, validateSlug } from "@chowk/shared";
import { CatalogView } from "../../../components/shop/catalog-view";
import { buildShopFaviconDataUri } from "../../../components/shop/shared/brand-icons";
import { TEMPLATE_CONFIG, pickLabel } from "../../../components/shop/template-config";
import { getPublicCatalog, getPublicShop } from "../../../lib/public-api";
import { localized, resolveLanguage } from "../../../lib/shop-helpers";

interface CatalogPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string | string[]; table?: string | string[] }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: CatalogPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!validateSlug(slug).valid) return {};
  const shop = await getPublicShop(slug);
  if (!templateHas(shop.templateType, "catalog")) return {};
  const query = await searchParams;
  const lang = resolveLanguage(shop, query.lang);
  const shopName = localized(shop.name, lang);
  const catalogLabel = pickLabel(TEMPLATE_CONFIG[shop.templateType].catalogLabel, lang);

  return {
    title: `${catalogLabel} · ${shopName}`,
    description: localized(shop.shortDescription, lang) || undefined,
    ...(shop.templateType === "GENERAL" || shop.templateType === "MENU_QR"
      ? { icons: { icon: shop.logoUrl || buildShopFaviconDataUri(shopName, shop.themeColor) } }
      : {}),
  };
}

export default async function ShopCatalogPage({ params, searchParams }: CatalogPageProps) {
  const { slug } = await params;
  if (!validateSlug(slug).valid) notFound();

  const [shop, query] = await Promise.all([getPublicShop(slug), searchParams]);
  if (!templateHas(shop.templateType, "catalog")) notFound();
  const catalog = await getPublicCatalog(slug);
  const lang = resolveLanguage(shop, query.lang);
  const rawTable = Array.isArray(query.table) ? query.table[0] : query.table;
  const table = rawTable?.trim() || undefined;

  return <CatalogView shop={shop} catalog={catalog} lang={lang} table={table} />;
}
