import Link from "next/link";
import { Package, Heart, MapPin, Sparkles } from "lucide-react";
import { Button } from "@/shared/ui/button";

/**
 * The signed-out state for /account.
 *
 * Replaces a bare "You are not logged in" line. Someone landing here has
 * already shown intent — they clicked an account link — so the screen
 * gives them the two actions that resolve it and says what an account is
 * for, rather than only stating what went wrong.
 */

const BENEFITS = [
  {
    icon: Package,
    title: "Track your orders",
    body: "Follow every delivery from checkout to your door, and reorder in a tap.",
  },
  {
    icon: Heart,
    title: "Save what you love",
    body: "Keep a wishlist across devices so a piece you liked is still there later.",
  },
  {
    icon: MapPin,
    title: "Faster checkout",
    body: "Store your delivery addresses once and skip re-entering them.",
  },
  {
    icon: Sparkles,
    title: "Early access",
    body: "Hear about new arrivals and private sales before they go public.",
  },
];

export function AccountSignedOut({
  forBookings = false,
}: {
  /** A booking theme's store: no shop promises, back to its services. */
  forBookings?: boolean;
} = {}) {
  return (
    <div className="py-16 px-4 sm:px-6 md:py-24 lg:px-8">
      <div className="mx-auto w-[95%] max-w-3xl text-center">
        <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">
          Your account
        </p>

        <h1 className="mt-4 font-heading text-3xl font-semibold text-foreground md:text-5xl">
          Sign in to continue
        </h1>

        <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
          {forBookings
            ? "Your orders and details live here. Sign in to pick up where you left off."
            : "Your orders, saved pieces and delivery details all live here. Sign in to pick up where you left off."}
        </p>

        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/login">
            <Button className="w-full sm:w-auto">Sign in</Button>
          </Link>
          <Link href="/register">
            <Button
              variant="outline"
              className="w-full border-border bg-background text-foreground transition-colors duration-300 hover:border-primary hover:bg-primary hover:text-primary-foreground sm:w-auto"
            >
              Create an account
            </Button>
          </Link>
        </div>

        {forBookings ? null : (
          <ul className="mt-14 grid gap-8 text-left sm:grid-cols-2 md:mt-20 md:gap-10">
            {BENEFITS.map(({ icon: Icon, title, body }) => (
              <li key={title} className="flex gap-4">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-full border border-border text-foreground">
                  <Icon className="size-4" aria-hidden />
                </span>
                <span>
                  <span className="block font-heading text-base font-semibold text-foreground">
                    {title}
                  </span>
                  <span className="mt-1 block text-sm leading-relaxed text-muted-foreground">
                    {body}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        )}

        <p className="mt-14 text-sm text-muted-foreground">
          Just browsing?{" "}
          {forBookings ? (
            <Link href="/services" className="text-foreground underline">
              See our services
            </Link>
          ) : (
            <Link href="/shop" className="text-foreground underline">
              Continue shopping
            </Link>
          )}
        </p>
      </div>
    </div>
  );
}
