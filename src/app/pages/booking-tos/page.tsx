import type { Metadata } from "next";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { BookingTermsClient } from "@/features/Services/ui/booking-terms-client";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: {
      title: "Booking Terms & Conditions",
      description: `How appointments with ${config.store.name} are booked, changed and cancelled.`,
    },
  });
}

export default async function BookingTermsPage() {
  const config = await getStorefrontConfig();

  return (
    <BookingTermsClient
      storeName={config.store.name}
      terms={config.pages?.services?.bookingTerms}
    />
  );
}
