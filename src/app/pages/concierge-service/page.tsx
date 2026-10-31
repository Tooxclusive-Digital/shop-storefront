import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { ConciergePageClient } from "@/themes/lsahome/concierge/concierge-page-client";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: config.pages?.concierge?.seo,
  });
}

export default async function ConciergeServicePage() {
  const config = await getStorefrontConfig();

  if (config.pages?.concierge?.enabled === false) notFound();

  return <ConciergePageClient concierge={config.pages?.concierge} />;
}
