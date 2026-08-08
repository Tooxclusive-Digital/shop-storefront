import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BookingPaymentClient } from "@/features/Services/ui/booking-payment-client";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { getStorefrontOrderById } from "@/features/orders/actions/orders";

// Minimal shape of the fields this page actually reads — the real
// getStorefrontOrderById return type is `any` (untyped upstream), but
// this page shouldn't propagate that.
type StorefrontOrderItem = {
  itemType?: string;
  name: string;
  metadata?: { guestEmail?: string; guestName?: string } | null;
};

type StorefrontOrderDetail = {
  id: string;
  orderNumber: string;
  currency: string;
  status: string;
  remainingMinor?: number;
  amountDueNowMinor?: number;
  items?: StorefrontOrderItem[];
};

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return buildMetadata({
    globalSeo: config.seo,
    pageSeo: {
      title: "Complete your booking",
      description: "Pay to confirm your appointment.",
    },
  });
}

// Server component, keyed only on orderId — this page must be fully
// recoverable from just the URL (a guest who closes the tab mid-payment
// and comes back later, possibly on a different device, has nothing else
// to go on). Everything the payment UI needs (amount still owed, guest
// email, service name) is derived here from the real order/order-item
// data, not carried in query params that can be lost.
export default async function BookingCheckoutPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;

  let order: StorefrontOrderDetail;
  try {
    order = await getStorefrontOrderById(orderId);
  } catch {
    return notFound();
  }

  if (!order?.id) return notFound();

  const serviceItem = (order.items ?? []).find(
    (it) => it.itemType === "service",
  );

  if (!serviceItem) return notFound();

  const guestEmail = serviceItem.metadata?.guestEmail ?? "";
  const guestName = serviceItem.metadata?.guestName ?? "";

  return (
    <BookingPaymentClient
      orderId={order.id}
      orderNumber={order.orderNumber}
      currency={order.currency}
      amountDueMinor={order.amountDueNowMinor ?? order.remainingMinor ?? 0}
      serviceName={serviceItem.name}
      guestEmail={guestEmail}
      guestName={guestName}
      orderStatus={order.status}
    />
  );
}
