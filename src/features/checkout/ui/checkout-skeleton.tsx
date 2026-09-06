import { Skeleton } from "@/shared/ui/skeleton";

/** Matches CheckoutClient's shell (contact/delivery/shipping/payment
 * form on the left, order summary on the right) so isLoading doesn't
 * just show a bare top progress bar over a blank page. */
export function CheckoutSkeleton() {
  return (
    <div className="min-h-screen bg-muted/30 text-foreground">
      <main className="mx-auto flex w-[95%] max-w-7xl flex-col gap-6 py-6 md:flex-row md:gap-8 md:py-10">
        <section className="flex-1 space-y-8">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="space-y-3 rounded-lg border bg-card p-4">
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-10 w-full" />
              <Skeleton className="h-10 w-full" />
            </div>
          ))}
        </section>

        {/* flex-1, matching the real summary — at a fixed 360px the page
            visibly reflowed the moment it loaded. */}
        <aside className="w-full space-y-4 rounded-lg border bg-card p-4 md:flex-1">
          <Skeleton className="h-5 w-32" />
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex gap-3">
              <Skeleton className="h-16 w-16 shrink-0 rounded-md" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
              </div>
            </div>
          ))}
          <Skeleton className="h-12 w-full mt-4" />
        </aside>
      </main>
    </div>
  );
}
