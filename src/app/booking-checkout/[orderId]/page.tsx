import type { Metadata } from "next";
import { BookingPaymentClient } from "@/features/Services/ui/booking-payment-client";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";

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

export default async function BookingCheckoutPage({
  params,
}: {
  params: Promise<{ orderId: string }>;
}) {
  const { orderId } = await params;
  return <BookingPaymentClient orderId={orderId} />;
}
