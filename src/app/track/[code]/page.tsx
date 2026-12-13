import type { Metadata } from "next";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { TrackResult } from "@/features/tracking/ui/track-result";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();
  const meta = await buildMetadata({
    globalSeo: config.seo,
    pageSeo: { title: "Track your order" },
  });
  // A shopper's own number: never in search results.
  return { ...meta, robots: { index: false, follow: false } };
}

/** One order, by the tracking number the emails link to. */
export default async function TrackCodePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <TrackResult code={decodeURIComponent(code)} />;
}
