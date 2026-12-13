import type { Metadata } from "next";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { TrackForm } from "@/features/tracking/ui/track-form";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();
  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: {
      title: "Track your order",
      description: "Follow your order with the tracking number on your email.",
    },
  });
}

/** Track my order: one box for the tracking number. */
export default function TrackPage() {
  return <TrackForm />;
}
