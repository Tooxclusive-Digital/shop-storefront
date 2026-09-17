import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import type { Metadata } from "next";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { StoresPageClient } from "@/themes/lsahome/stores/stores-page-client";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: config.pages?.stores?.seo,
  });
}

export default async function StoresPage() {
  const config = await getStorefrontConfig();

  return <StoresPageClient stores={config.pages?.stores} />;
}
