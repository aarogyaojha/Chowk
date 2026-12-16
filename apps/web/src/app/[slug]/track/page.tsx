import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { templateHas, validateSlug } from "@chowk/shared";
import { TrackView } from "../../../components/shop/track-view";
import { getPublicShop } from "../../../lib/public-api";
import { localized, resolveLanguage } from "../../../lib/shop-helpers";

interface TrackPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
}

export async function generateMetadata({
  params,
  searchParams,
}: TrackPageProps): Promise<Metadata> {
  const { slug } = await params;
  if (!validateSlug(slug).valid) return {};
  const shop = await getPublicShop(slug);
  if (!templateHas(shop.templateType, "tracking")) return {};
  const query = await searchParams;
  const lang = resolveLanguage(shop, query.lang);
  const shopName = localized(shop.name, lang);

  return {
    title: `${lang === "ne" ? "सेवा ट्र्याक" : "Track service"} · ${shopName}`,
    description: localized(shop.shortDescription, lang) || undefined,
  };
}

export default async function ShopTrackPage({ params, searchParams }: TrackPageProps) {
  const { slug } = await params;
  if (!validateSlug(slug).valid) notFound();

  const [shop, query] = await Promise.all([getPublicShop(slug), searchParams]);
  if (!templateHas(shop.templateType, "tracking")) notFound();

  const lang = resolveLanguage(shop, query.lang);
  return <TrackView shop={shop} lang={lang} />;
}
