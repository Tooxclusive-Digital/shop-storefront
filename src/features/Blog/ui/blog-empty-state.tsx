import Link from "next/link";
import { Feather } from "lucide-react";
import { Button } from "@/shared/ui/button";

/**
 * Shown when the journal has no published posts.
 *
 * The list renderers return null on an empty array, which left the page
 * as a header floating over nothing. A first-time visitor could not tell
 * whether the blog was empty or broken.
 *
 * Deliberately does not apologise or promise a date — an empty journal is
 * a normal state for a new storefront, and a "coming soon" that never
 * arrives ages badly.
 */
export function BlogEmptyState() {
  return (
    <div className="mx-auto max-w-xl py-16 text-center md:py-24">
      <span className="mx-auto flex size-14 items-center justify-center rounded-full border border-border text-muted-foreground">
        <Feather className="size-5" aria-hidden />
      </span>

      <h2 className="mt-6 font-heading text-2xl font-semibold text-foreground md:text-3xl">
        The journal is being written
      </h2>

      <p className="mt-4 text-base leading-relaxed text-muted-foreground">
        We&apos;re putting together guides on choosing linens, caring for them,
        and making a house feel like yours. In the meantime, our size and
        monogram guides are already here.
      </p>

      <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
        <Link href="/guides">
          <Button className="w-full sm:w-auto">Browse our guides</Button>
        </Link>
        <Link href="/shop">
          <Button
            variant="outline"
            className="w-full border-border bg-background text-foreground transition-colors duration-300 hover:border-primary hover:bg-primary hover:text-primary-foreground sm:w-auto"
          >
            Shop all
          </Button>
        </Link>
      </div>
    </div>
  );
}
