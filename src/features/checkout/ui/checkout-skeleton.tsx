import { Skeleton } from "@/shared/ui/skeleton";

/** Mirrors CheckoutClient's shell — the two-panel split, the 7/5 column
 * ratio, and the card-on-mobile / flat-on-desktop treatment — so the
 * page does not visibly reflow the moment the real content lands. */
export function CheckoutSkeleton() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="md:bg-linear-to-r md:from-background md:from-[calc(50%-min(100vw,80rem)/2+min(100vw,80rem)*7/12)] md:to-muted/40 md:to-[calc(50%-min(100vw,80rem)/2+min(100vw,80rem)*7/12)]">
        <div className="mx-auto w-full max-w-7xl md:flex md:min-h-screen md:items-stretch">
          <section className="min-w-0 space-y-4 bg-muted/40 px-4 py-6 md:basis-7/12 md:space-y-0 md:bg-transparent md:px-10 md:py-12">
            {Array.from({ length: 3 }).map((_, i) => (
              <div
                key={i}
                className="space-y-3 rounded-xl border bg-card p-5 md:rounded-none md:border-0 md:border-t md:bg-transparent md:p-0 md:py-8 md:first:border-t-0 md:first:pt-0"
              >
                <Skeleton className="h-6 w-40" />
                <Skeleton className="h-12 w-full" />
                <Skeleton className="h-12 w-full" />
              </div>
            ))}
          </section>

          <aside className="w-full min-w-0 bg-muted/40 px-4 pb-8 md:basis-5/12 md:bg-transparent md:px-10 md:py-12">
            <div className="space-y-4 rounded-xl border bg-card p-5 md:rounded-none md:border-0 md:bg-transparent md:p-0">
              <Skeleton className="h-6 w-32" />
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="flex gap-3">
                  <Skeleton className="size-16 shrink-0 rounded-md" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-1/3" />
                  </div>
                </div>
              ))}
              <Skeleton className="mt-4 h-12 w-full" />
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
