"use client";

import Image from "next/image";
import Link from "next/link";
import { toast } from "sonner";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Skeleton } from "@/shared/ui/skeleton";
import { formatOrderDate } from "@/features/orders/helper/format";
import { DeliveryTimeline } from "@/features/orders/ui/delivery-timeline";
import { OrderProgress } from "@/features/orders/ui/order-progress";
import { GotIt } from "@/features/orders/ui/got-it";
import { TrackingNumbers } from "@/features/orders/ui/tracking-numbers";
import { confirmReceivedByCode, trackOrder } from "../actions/track";
import { describeTracked } from "../helper/describe-tracked";
import { TrackForm } from "./track-form";

/**
 * The Track page for one number (docs/deliveries/tracking.md, section 6).
 * Fetched in the browser like the order page, so times show in the
 * shopper's own time zone.
 */
export function TrackResult({ code }: { code: string }) {
  const qc = useQueryClient();
  const { data, isError } = useQuery({
    queryKey: ["track", code],
    queryFn: () => trackOrder(code),
    retry: false,
    staleTime: 0,
  });

  if (isError) {
    return (
      <TrackForm
        key={code}
        initialCode={code}
        error="We couldn't look that up just now. Try again in a moment."
      />
    );
  }
  if (!data) return <TrackSkeleton />;
  if (!data.ok) {
    return <TrackForm key={code} initialCode={code} error={data.message} />;
  }

  const order = data.order;
  const { title, message, steps, tracked } = describeTracked(order);
  const delivery = order.delivery;

  return (
    <div className="mx-auto max-w-2xl px-4 py-10 md:py-14">
      <header>
        <p className="text-sm text-muted-foreground">
          Order {order.orderNumber}
          {order.placedAt ? ` · ${formatOrderDate(order.placedAt)}` : null}
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-balance md:text-4xl">
          {title}
        </h1>
        {message ? (
          <p className="mt-2 text-base text-muted-foreground">{message}</p>
        ) : null}
      </header>

      <div className="mt-10 flex flex-col gap-8">
        {delivery.canConfirm ? (
          <GotIt
            onConfirm={async () => {
              const failed = await confirmReceivedByCode(code);
              if (!failed) {
                toast.success("Thanks for letting us know.");
                await qc.invalidateQueries({ queryKey: ["track", code] });
              }
              return failed;
            }}
          />
        ) : null}

        {steps ? (
          tracked ? (
            <DeliveryTimeline steps={steps} />
          ) : (
            <OrderProgress steps={steps} />
          )
        ) : null}

        <section className="rounded-xl border border-border p-5 md:p-6">
          {order.area ? (
            <>
              <h2 className="text-sm text-muted-foreground">Delivering to</h2>
              <p className="mt-1.5 text-sm font-medium">{order.area}</p>
            </>
          ) : null}
          <div className={order.area ? "mt-5 border-t border-border pt-4" : ""}>
            <TrackingNumbers delivery={delivery} />
          </div>
        </section>

        {order.items.length ? (
          <section aria-labelledby="track-items-heading">
            <h2
              id="track-items-heading"
              className="font-heading text-base font-semibold"
            >
              In this order
            </h2>
            <ul className="mt-4 space-y-4">
              {order.items.map((it, i) => (
                <li key={`${i}-${it.name}`} className="flex items-center gap-4">
                  <div className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-border bg-muted">
                    {it.imageUrl ? (
                      <Image
                        src={it.imageUrl}
                        alt=""
                        fill
                        sizes="56px"
                        className="object-cover"
                      />
                    ) : null}
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="line-clamp-2 text-sm font-medium">
                      {it.name}
                    </p>
                    {it.detail ? (
                      <p className="mt-0.5 text-sm text-muted-foreground">
                        {it.detail}
                      </p>
                    ) : null}
                  </div>
                  <p className="text-sm text-muted-foreground tabular-nums">
                    × {it.quantity}
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        <p className="border-t border-border pt-6 text-sm text-muted-foreground">
          <Link
            href="/track"
            className="font-medium text-foreground underline underline-offset-4"
          >
            Track another order
          </Link>
        </p>
      </div>
    </div>
  );
}

function TrackSkeleton() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-10 md:py-14" aria-busy>
      <Skeleton className="h-4 w-56" />
      <Skeleton className="mt-4 h-9 w-80 max-w-full" />
      <Skeleton className="mt-3 h-5 w-96 max-w-full" />
      <Skeleton className="mt-10 h-64 w-full rounded-xl" />
    </div>
  );
}
