import { Container } from "../../ui/container";
import { Skeleton } from "../../ui/skeleton";

export { GeneralStoreCatalogSkeleton, GeneralStoreHomeSkeleton } from "../general-store/skeletons";

export function MenuQrHomeSkeleton() {
  return (
    <div
      aria-busy="true"
      aria-label="Loading menu"
      className="min-h-dvh bg-background pb-20 md:pb-0"
    >
      <div className="border-b border-border bg-card py-3">
        <Container className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Skeleton className="h-9 w-9 rounded-full" />
            <Skeleton className="h-5 w-36 rounded-full" />
          </div>
          <div className="flex items-center gap-2">
            <Skeleton className="hidden h-11 w-24 rounded-full md:block" />
            <Skeleton className="hidden h-11 w-28 rounded-full md:block" />
            <Skeleton className="h-11 w-16 rounded-full" />
            <Skeleton className="h-11 w-11 rounded-full" />
          </div>
        </Container>
      </div>

      <div className="border-b border-border bg-card py-4 sm:py-6">
        <Container className="grid gap-5 md:grid-cols-2 md:items-center md:gap-8">
          <div className="space-y-3">
            <Skeleton className="h-6 w-40 rounded-full" />
            <Skeleton className="h-8 w-2/3 rounded-lg" />
            <Skeleton className="h-5 w-3/4 rounded-lg" />
            <Skeleton className="h-11 w-32 rounded-full" />
          </div>
          <Skeleton className="aspect-[16/10] w-full rounded-2xl" />
        </Container>
      </div>

      <div className="py-6 sm:py-8">
        <Container className="space-y-4">
          <Skeleton className="h-7 w-40 rounded-lg" />
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="overflow-hidden rounded-2xl border border-border bg-card">
                <Skeleton className="aspect-[4/3] w-full rounded-none" />
                <div className="space-y-2 p-3 sm:p-4">
                  <Skeleton className="h-5 w-3/4 rounded" />
                  <Skeleton className="h-5 w-1/2 rounded" />
                </div>
              </div>
            ))}
          </div>
        </Container>
      </div>
    </div>
  );
}

export { GeneralStoreCatalogSkeleton as MenuQrCatalogSkeleton } from "../general-store/skeletons";
