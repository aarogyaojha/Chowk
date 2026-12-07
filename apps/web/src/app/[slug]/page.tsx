import { notFound } from "next/navigation";
import { RESERVED_SLUGS, SLUG_MAX_LENGTH, SLUG_MIN_LENGTH, SLUG_REGEX } from "@chowk/shared";
import { Placeholder } from "../../components/ui/placeholder";
export default async function ShopPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (
    !SLUG_REGEX.test(slug) ||
    slug.length < SLUG_MIN_LENGTH ||
    slug.length > SLUG_MAX_LENGTH ||
    (RESERVED_SLUGS as readonly string[]).includes(slug)
  )
    notFound();
  return <Placeholder title={slug} />;
}
