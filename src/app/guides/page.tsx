import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { GuidesHubClient } from "@/themes/lsahome/guides/guides-hub-client";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: config.pages?.guides?.seo,
  });
}

export default async function GuidesPage() {
  const config = await getStorefrontConfig();
  const guides = config.pages?.guides;

  if (!guides?.entries?.length) notFound();

  return <GuidesHubClient config={guides} />;
}
