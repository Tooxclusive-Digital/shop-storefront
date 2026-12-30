"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/shared/ui/button";
import { Skeleton } from "@/shared/ui/skeleton";
import { useThemeMoney } from "@/themes/use-theme-money";
import { usePaymentMethods } from "@/features/checkout/hooks/use-payment-methods";
import { trackPurchase } from "@/features/integrations/lib/shop-events";
import { useStorefrontOrder } from "../hooks/use-order";
import { confirmOrderReceived } from "../actions/orders";
import type { StorefrontOrder } from "../types/storefront-order";
import { describeOrder, isOrderPaid } from "../helper/describe-order";
import { formatOrderDate, formatOrderTime } from "../helper/format";
import { BankDetails, BankTransferCard } from "./bank-transfer-card";
import { BankTransferEvidenceSection } from "./BankTransferEvidenceSection";
import { OrderProgress } from "./order-progress";
import { DeliveryTimeline } from "./delivery-timeline";
import { GotIt } from "./got-it";
import { OrderSummary } from "./order-summary";
import { OrderFulfilment } from "./order-fulfilment";

type Props = {
  orderId: string;
  /** The store's WhatsApp number, for "Need help?" — from the footer's
   * WhatsApp widget config. */
  whatsappPhone?: string | null;
};

const ENDED = ["cancelled", "canceled", "refunded", "partially_refunded"];

const PROVIDER_LABEL: Record<string, string> = {
  paystack: "Paystack",
  stripe: "Stripe",
};

function paymentLabel(order: StorefrontOrder) {
  const isPickup = order.deliveryMethodType === "pickup";
  switch (order.paymentMethodType) {
    case "gateway":
      return (
        PROVIDER_LABEL[order.paymentProvider ?? ""] ?? "Card or bank payment"
      );
    case "bank_transfer":
      return "Bank transfer";
    case "cash":
      return isPickup ? "Cash on pickup" : "Cash on delivery";
    default:
      return null;
  }
}

export function OrderDetails({ orderId, whatsappPhone }: Props) {
  const qc = useQueryClient();
  const money = useThemeMoney();

  const {
    data: paymentMethods,
    isLoading: paymentMethodsLoading,
    isError: paymentMethodsIsError,
  } = usePaymentMethods();

  const { data: order, isLoading, isError } = useStorefrontOrder(orderId);

  useEffect(() => {
    if (order) trackPurchase(order);
  }, [order]);

  const bankDetails: BankDetails | null = useMemo(() => {
    if (order?.paymentMethodType !== "bank_transfer") return null;

    const details = paymentMethods?.methods?.find(
      (m: any) => m?.method === "bank_transfer",
    )?.bankDetails;
    if (!details) return null;

    return {
      bankName: details.bankName ?? "—",
      accountName: details.accountName ?? "—",
      accountNumber: details.accountNumber ?? "—",
      note:
        details.instructions ??
        `Use ${order.orderNumber} as the payment reference.`,
    };
  }, [order, paymentMethods]);

  // A failed background check (the card-confirmation poll, say) keeps the
  // order already on screen; only a first load that fails shows this.
  if (!order) {
    if (isLoading || !isError) return <OrderDetailsSkeleton />;
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center md:py-24">
        <h1 className="font-heading text-2xl font-semibold tracking-tight">
          We couldn&apos;t find this order
        </h1>
        <p className="mt-3 text-muted-foreground">
          Check the link in your order confirmation email. If it still
          doesn&apos;t open, get in touch and we&apos;ll look it up for you.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Button asChild size="lg" className="h-11">
            <Link href="/shop">Continue shopping</Link>
          </Button>
          <Button asChild variant="clean" size="lg" className="h-11">
            <Link href="/contact">Contact us</Link>
          </Button>
        </div>
      </div>
    );
  }

  const paid = isOrderPaid(order);
  const ended = ENDED.includes(order.status);
  const { title, message, steps, tracked } = describeOrder(order, money);
  const owesTransfer =
    order.paymentMethodType === "bank_transfer" && !paid && !ended;
  const method = paymentLabel(order);

  const helpHref = whatsappPhone
    ? `https://wa.me/${whatsappPhone.replace(/\D/g, "")}?text=${encodeURIComponent(
        `Hi, I have a question about my order ${order.orderNumber}`,
      )}`
    : null;

  return (
    <div data-page="order" className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <header className="max-w-2xl">
        <p className="text-sm text-muted-foreground">
          Order {order.orderNumber}
          {order.createdAt ? ` · ${formatOrderDate(order.createdAt)}` : null}
        </p>
        <h1 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-balance md:text-4xl">
          {title}
        </h1>
        {message ? (
          <p className="mt-2 text-base text-muted-foreground">{message}</p>
        ) : null}
        {paid && !ended && order.contact?.email ? (
          <p className="mt-1 text-sm text-muted-foreground">
            We&apos;ve emailed you a confirmation.
          </p>
        ) : null}
      </header>

      {/* On phones the summary sits after the next step, before the
          details; from lg it's a sticky column beside everything. The left
          column is display:contents below lg so its children can be
          ordered around the summary. */}
      <div className="mt-10 flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:items-start lg:gap-14">
        <div className="contents lg:flex lg:flex-col lg:gap-8">
          {steps ? (
            <div className="order-1 lg:order-0">
              {tracked ? (
                <DeliveryTimeline steps={steps} />
              ) : (
                <OrderProgress steps={steps} />
              )}
            </div>
          ) : null}

          {!ended ? (
            <div className="order-2 flex flex-col gap-4 lg:order-0">
              {order.delivery?.canConfirm ? (
                <GotIt
                  onConfirm={async () => {
                    const failed = await confirmOrderReceived(orderId);
                    if (!failed) {
                      toast.success("Thanks for letting us know.");
                      await qc.invalidateQueries({
                        queryKey: ["storefront-order", orderId],
                      });
                    }
                    return failed;
                  }}
                />
              ) : null}

              {owesTransfer ? (
                paymentMethodsLoading ? (
                  <Skeleton className="h-72 w-full rounded-xl" />
                ) : bankDetails ? (
                  <BankTransferCard
                    details={bankDetails}
                    amount={money(order.amountDueNowMinor / 100)}
                    amountValue={String(order.amountDueNowMinor / 100)}
                  >
                    {order.payment?.status === "pending" ? (
                      <BankTransferEvidenceSection
                        payment={order.payment}
                        onUploaded={async () => {
                          toast.success(
                            "Proof of payment sent. We'll check it shortly.",
                          );
                          qc.invalidateQueries({
                            queryKey: ["storefront-order", orderId],
                          });
                        }}
                      />
                    ) : null}
                  </BankTransferCard>
                ) : (
                  <p className="rounded-xl border border-border p-5 text-sm text-muted-foreground">
                    {paymentMethodsIsError
                      ? "We couldn't load the bank details. Refresh the page, or contact us for them."
                      : "Contact us for the bank details to complete your payment."}
                  </p>
                )
              ) : null}

              <OrderFulfilment order={order} />
            </div>
          ) : null}

          <dl className="order-4 grid gap-x-10 gap-y-5 border-t border-border pt-8 text-sm sm:grid-cols-2 lg:order-0">
            {order.contact?.email ? (
              <div className="min-w-0">
                <dt className="text-muted-foreground">Contact</dt>
                <dd className="mt-1 truncate">{order.contact?.email}</dd>
              </div>
            ) : null}
            {method ? (
              <div>
                <dt className="text-muted-foreground">Payment</dt>
                <dd className="mt-1">
                  {method}
                  <span className="block text-muted-foreground">
                    {order.status === "refunded"
                      ? "Refunded"
                      : paid && order.paidAt
                        ? `Paid ${formatOrderTime(order.paidAt)}`
                        : paid
                          ? "Paid"
                          : ended
                            ? "Not paid"
                            : "Not paid yet"}
                  </span>
                </dd>
              </div>
            ) : null}
          </dl>

          <div className="order-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between lg:order-0">
            <Button asChild size="lg" className="h-11 sm:w-auto">
              <Link href="/shop">Continue shopping</Link>
            </Button>
            <p className="text-sm text-muted-foreground">
              Need help?{" "}
              {helpHref ? (
                <a
                  href={helpHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  Message us on WhatsApp
                </a>
              ) : (
                <Link
                  href="/contact"
                  className="font-medium text-foreground underline underline-offset-4"
                >
                  Contact us
                </Link>
              )}
            </p>
          </div>
        </div>

        <aside className="order-3 rounded-2xl bg-muted/60 p-5 md:p-6 lg:sticky lg:top-24 lg:order-0">
          <OrderSummary order={order} />
        </aside>
      </div>
    </div>
  );
}

function OrderDetailsSkeleton() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14" aria-busy>
      <Skeleton className="h-4 w-56" />
      <Skeleton className="mt-4 h-9 w-80 max-w-full" />
      <Skeleton className="mt-3 h-5 w-96 max-w-full" />
      <div className="mt-10 flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_400px] lg:gap-14">
        <div className="space-y-8">
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-40 w-full rounded-xl" />
        </div>
        <Skeleton className="h-80 w-full rounded-2xl" />
      </div>
    </div>
  );
}
