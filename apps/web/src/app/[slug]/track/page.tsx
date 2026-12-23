import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { templateHas, validateSlug } from "@chowk/shared";
import { buildShopFaviconDataUri } from "../../../components/shop/shared/brand-icons";
import { TrackView } from "../../../components/shop/track-view";
import { getPublicShop } from "../../../lib/public-api";
import { localized, resolveLanguage } from "../../../lib/shop-helpers";

interface TrackPageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{
    lang?: string | string[];
    q?: string | string[];
    trackingNo?: string | string[];
    phone?: string | string[];
  }>;
}

function firstParam(val?: string | string[]): string | undefined {
  const raw = Array.isArray(val) ? val[0] : val;
  const trimmed = raw?.trim();
  return trimmed ? trimmed : undefined;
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
    icons: { icon: shop.logoUrl || buildShopFaviconDataUri(shopName, shop.themeColor) },
  };
}

export default async function ShopTrackPage({ params, searchParams }: TrackPageProps) {
  const { slug } = await params;
  if (!validateSlug(slug).valid) notFound();

  const [shop, query] = await Promise.all([getPublicShop(slug), searchParams]);
  if (!templateHas(shop.templateType, "tracking")) notFound();

  const lang = resolveLanguage(shop, query.lang);
  const initialQuery =
    firstParam(query.q) ?? firstParam(query.trackingNo) ?? firstParam(query.phone);

  return <TrackView shop={shop} lang={lang} initialQuery={initialQuery} />;
}
