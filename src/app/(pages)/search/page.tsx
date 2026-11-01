import { Suspense } from "react";
import { SearchPageClient } from "@/features/Search/ui/search-page-client";

import type { Metadata } from "next";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";

// Was hardcoded to "Search Products | Serene" on every store.
export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();
  const storeName = config.store?.name ?? "";
  const base = await buildMetadata({
    globalSeo: config.seo,
    pageSeo: {
      title: "Search",
      description: storeName ? `Search everything at ${storeName}.` : undefined,
    },
  });
  return {
    ...base,
    robots: { index: false, follow: true },
    alternates: { canonical: "/search" },
  };
}

export default function Page() {
  // SearchPageClient reads useSearchParams to seed its query — needs its
  // own Suspense boundary so it doesn't opt the whole route out of static
  // rendering (see shop/page.tsx for the same pattern).
  return (
    <Suspense fallback={null}>
      <SearchPageClient />
    </Suspense>
  );
}
