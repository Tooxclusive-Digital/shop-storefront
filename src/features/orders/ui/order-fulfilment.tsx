import { ArrowUpRight } from "lucide-react";
import type { StorefrontOrder } from "../types/storefront-order";
import { tidyPlaceName } from "../helper/format";
import { TrackingNumbers } from "./tracking-numbers";

/** Where the order goes: the pickup location, or the delivery address. */
export function OrderFulfilment({ order }: { order: StorefrontOrder }) {
  const pickup = order.pickupLocation;
  const address = order.shippingAddress;

  if (pickup) {
    const lines = [
      pickup.address1,
      pickup.address2,
      pickup.state ? tidyPlaceName(pickup.state) : null,
    ].filter(Boolean) as string[];
    const directions = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
      [pickup.name, ...lines].join(", "),
    )}`;

    return (
      <section className="rounded-xl border border-border p-5 md:p-6">
        <h2 className="text-sm text-muted-foreground">Pick up from</h2>
        <p className="mt-1.5 font-heading text-lg font-semibold">
          {pickup.name}
        </p>
        {lines.length ? (
          <address className="mt-1 text-sm leading-relaxed not-italic">
            {lines.map((line) => (
              <span key={line} className="block">
                {line}
              </span>
            ))}
          </address>
        ) : null}
        {pickup.instructions ? (
          <p className="mt-3 text-sm text-muted-foreground">
            {pickup.instructions}
          </p>
        ) : null}
        {lines.length ? (
          <a
            href={directions}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-1 text-sm font-medium underline-offset-4 hover:underline"
          >
            Get directions
            <ArrowUpRight className="size-4" aria-hidden />
            <span className="sr-only">(opens Google Maps)</span>
          </a>
        ) : null}
      </section>
    );
  }

  if (address) {
    const name = [address.firstName, address.lastName]
      .filter(Boolean)
      .join(" ");
    const cityLine = [address.city, address.state, address.postalCode]
      .filter(Boolean)
      .join(", ");
    const lines = [
      name,
      address.address1,
      address.address2,
      cityLine,
      address.country,
      address.phone,
    ].filter(Boolean) as string[];

    return (
      <section className="rounded-xl border border-border p-5 md:p-6">
        <h2 className="text-sm text-muted-foreground">Delivering to</h2>
        <address className="mt-1.5 text-sm leading-relaxed not-italic">
          {lines.map((line, i) => (
            <span
              key={`${i}-${line}`}
              className={name && i === 0 ? "block font-medium" : "block"}
            >
              {line}
            </span>
          ))}
        </address>
        {order.shippingMethodLabel ? (
          <p className="mt-3 text-sm text-muted-foreground">
            {order.shippingMethodLabel}
          </p>
        ) : null}
        {order.delivery?.trackingCode ? (
          <div className="mt-5 border-t border-border pt-4">
            <TrackingNumbers delivery={order.delivery} />
          </div>
        ) : null}
      </section>
    );
  }

  return null;
}
