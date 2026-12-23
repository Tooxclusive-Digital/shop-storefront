"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import { useThemeMoney } from "@/themes/use-theme-money";
import type { StorefrontOrder } from "../types/storefront-order";

/** The name without the options, which have a line of their own below. */
const nameOnly = (name: string, options?: string | null) =>
  options && name.endsWith(` - ${options}`)
    ? name.slice(0, -(options.length + 3))
    : name;

function Row({
  label,
  value,
  className,
}: {
  label: React.ReactNode;
  value: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex items-baseline justify-between gap-4", className)}>
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{value}</dd>
    </div>
  );
}

/** The items and what they came to, laid out like the checkout summary so
 * the customer recognises what they just paid for. */
export function OrderSummary({ order }: { order: StorefrontOrder }) {
  const money = useThemeMoney();
  const isPickup = order.deliveryMethodType === "pickup";
  const discount = Number(order.discountTotal);
  const shipping = Number(order.shippingTotal);
  const tax = Number(order.taxTotal);
  const count = order.items.reduce((n, it) => n + it.quantity, 0);
  const partlyPaid = order.alreadyPaidMinor > 0 && order.remainingMinor > 0;

  return (
    <section aria-labelledby="order-summary-heading">
      <div className="flex items-baseline justify-between">
        <h2
          id="order-summary-heading"
          className="font-heading text-base font-semibold"
        >
          Order summary
        </h2>
        <p className="text-sm text-muted-foreground">
          {count} item{count === 1 ? "" : "s"}
        </p>
      </div>

      <ul className="mt-5 space-y-5">
        {order.items.map((it) => (
          <li key={it.id} className="flex gap-4">
            <div className="relative size-16 shrink-0">
              <div className="relative size-full overflow-hidden rounded-lg border border-border bg-muted">
                {it.imageUrl ? (
                  <Image
                    src={it.imageUrl}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                ) : null}
              </div>
              <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-foreground/75 px-1.5 text-[11px] font-semibold text-background tabular-nums">
                <span className="sr-only">Quantity </span>
                {it.quantity}
              </span>
            </div>

            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 text-sm font-medium">
                {nameOnly(it.name, it.variantTitle)}
              </p>
              {it.variantTitle ? (
                <p className="mt-0.5 text-sm text-muted-foreground">
                  {it.variantTitle}
                </p>
              ) : null}
              {it.quantity > 1 && it.unitPrice != null ? (
                <p className="mt-0.5 text-sm text-muted-foreground tabular-nums">
                  {money(Number(it.unitPrice))} each
                </p>
              ) : null}
            </div>

            <p className="text-sm font-medium whitespace-nowrap tabular-nums">
              {it.lineTotal != null ? money(Number(it.lineTotal)) : "—"}
            </p>
          </li>
        ))}
      </ul>

      <dl className="mt-6 space-y-2.5 border-t border-border pt-5 text-sm">
        <Row label="Subtotal" value={money(Number(order.subtotal))} />
        {discount > 0 ? (
          <Row label="Discount" value={`−${money(discount)}`} />
        ) : null}
        <Row
          label={isPickup ? "Pickup" : "Delivery"}
          value={shipping > 0 ? money(shipping) : "Free"}
        />
        {tax > 0 && !order.taxIncluded ? (
          <Row label="Tax" value={money(tax)} />
        ) : null}

        <div className="flex items-baseline justify-between gap-4 border-t border-border pt-4">
          <dt className="text-base font-semibold">Total</dt>
          <dd className="text-right">
            <span className="text-xl font-semibold tabular-nums">
              {money(Number(order.total))}
            </span>
            {tax > 0 && order.taxIncluded ? (
              <span className="mt-0.5 block text-xs text-muted-foreground tabular-nums">
                Includes {money(tax)} tax
              </span>
            ) : null}
          </dd>
        </div>

        {partlyPaid ? (
          <>
            <Row label="Paid" value={money(order.alreadyPaidMinor / 100)} />
            <Row
              label="Left to pay"
              value={money(order.remainingMinor / 100)}
              className="font-medium [&_dt]:text-foreground"
            />
          </>
        ) : null}
      </dl>
    </section>
  );
}
