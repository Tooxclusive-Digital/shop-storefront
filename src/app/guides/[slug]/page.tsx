import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { GuidePageClient } from "@/themes/lsahome/guides/guide-page-client";

/** Templated guides only — entries carrying their own `href` own a
 *  separate route (e.g. /guides/monogram) and are not served from here. */
async function getEntry(slug: string) {
  const config = await getStorefrontConfig();
  const entry = config.pages?.guides?.entries?.find((e) => e.slug === slug);
  return entry?.sections?.length ? entry : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [config, entry] = await Promise.all([
    getStorefrontConfig(),
    getEntry(slug),
  ]);

  return await buildMetadata({
    globalSeo: config.seo,
    pageSeo: entry?.seo ?? {
      title: entry?.title,
      description: entry?.summary,
    },
  });
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const entry = await getEntry(slug);

  if (!entry) notFound();

  return <GuidePageClient entry={entry} />;
}
