import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { MonogramPageClient } from "@/themes/lsahome/monogram/monogram-page-client";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: config.pages?.monogram?.seo,
  });
}

export default async function MonogramPage() {
  const config = await getStorefrontConfig();

  if (config.pages?.monogram?.enabled === false) notFound();

  return <MonogramPageClient monogram={config.pages?.monogram} />;
}
