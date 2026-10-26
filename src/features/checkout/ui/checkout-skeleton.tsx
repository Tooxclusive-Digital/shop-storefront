import { Skeleton } from "@/shared/ui/skeleton";

/** Mirrors CheckoutClient's shell — the phone's summary bar, the two-panel
 * split at 7/5 from md up, and the flat sections — so the page does not
 * visibly reflow the moment the real content lands. */
export function CheckoutSkeleton() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="flex h-14 items-center justify-between border-b bg-muted/40 px-4 md:hidden">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="h-5 w-24" />
      </div>

      <div className="md:bg-linear-to-r md:from-background md:from-[calc(50%-min(100vw,80rem)/2+min(100vw,80rem)*7/12)] md:to-muted/40 md:to-[calc(50%-min(100vw,80rem)/2+min(100vw,80rem)*7/12)]">
        <div className="mx-auto w-full max-w-7xl md:flex md:min-h-screen md:items-stretch">
          <section className="min-w-0 px-4 pb-12 pt-6 md:basis-7/12 md:px-10 md:py-12">
            <div className="w-full max-w-xl space-y-10 md:ml-auto">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="space-y-4">
                  <Skeleton className="h-6 w-40" />
                  <Skeleton className="h-12 w-full" />
                  <Skeleton className="h-12 w-full" />
                </div>
              ))}
            </div>
          </section>

          <aside className="hidden w-full min-w-0 md:block md:basis-5/12 md:px-10 md:py-12">
            <div className="max-w-md space-y-5">
              <Skeleton className="h-6 w-36" />
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="size-16 shrink-0 rounded-md" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                </div>
              ))}
              <Skeleton className="h-12 w-full" />
              <Skeleton className="h-28 w-full" />
              <Skeleton className="h-14 w-full" />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
