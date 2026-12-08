import { notFound } from "next/navigation";
import { validateSlug } from "@chowk/shared";
import { Placeholder } from "../../components/ui/placeholder";
export default async function ShopPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!validateSlug(slug).valid) notFound();
  return <Placeholder title={slug} />;
}
