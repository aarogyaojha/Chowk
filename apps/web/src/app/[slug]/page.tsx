import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { validateSlug } from "@chowk/shared";
import { ShopHome } from "../../components/shop/shop-home";
import { getPublicShop } from "../../lib/public-api";
import { localized, resolveLanguage } from "../../lib/shop-helpers";

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
}

export async function generateMetadata({ params, searchParams }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!validateSlug(slug).valid) return {};
  const shop = await getPublicShop(slug);
  const { lang: langParam } = await searchParams;
  const lang = resolveLanguage(shop, langParam);
  const title = localized(shop.name, lang);
  const description = localized(shop.shortDescription, lang) || localized(shop.about, lang);
  const ogImage = shop.heroImageUrl || shop.logoUrl;

  return {
    title,
    description: description || undefined,
    openGraph: {
      title,
      description: description || undefined,
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
  };
}

export default async function ShopPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  if (!validateSlug(slug).valid) notFound();

  const [shop, query] = await Promise.all([getPublicShop(slug), searchParams]);
  const lang = resolveLanguage(shop, query.lang);

  return <ShopHome shop={shop} lang={lang} />;
}
