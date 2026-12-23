import { Container } from "../../../components/ui/container";
import { Skeleton } from "../../../components/ui/skeleton";

export default function ShopCatalogLoading() {
  return (
    <div aria-busy="true" aria-label="Loading catalog" className="min-h-dvh bg-background">
      <div className="border-b border-border bg-card py-4">
        <Container className="flex items-center justify-between gap-3">
          <Skeleton className="h-7 w-32 rounded-lg" />
          <Skeleton className="h-11 w-24 rounded-full" />
        </Container>
      </div>
      <div className="py-6">
        <Container className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
          <Skeleton className="h-40 w-full rounded-2xl" />
        </Container>
      </div>
    </div>
  );
}
