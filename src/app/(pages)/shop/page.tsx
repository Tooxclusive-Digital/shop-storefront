import { Suspense } from "react";
import type { Metadata } from "next";
import { listProducts } from "@/features/Products/actions/products";
import { ShopPageClient } from "@/features/Shop/ui/shop-page-client";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { ShopPageSkeleton } from "@/features/skeletons/shop-page.skeleton";
import { getRequestBaseUrl } from "@/shared/seo/get-request-base-url";

export async function generateMetadata(): Promise<Metadata> {
  const config = await getStorefrontConfig();
  const storeName = config.store?.name ?? "Store";

  const baseUrl = await getRequestBaseUrl();
  const canonical = baseUrl ? `${baseUrl}/shop` : "/shop";

  return {
    ...await buildMetadata({
      globalSeo: config.seo,
      pageSeo: {
        title: `Shop | ${storeName}`,
        description: `Browse all products available at ${storeName}.`,
        ogImage: config.seo?.ogImage,
      },
    }),
    alternates: { canonical },
  };
}

export default async function ShopPage() {
  const limit = 24;
  const initialProducts = await listProducts({ limit, offset: 0 });

  // ShopPageClient reads useSearchParams to seed its filters. Without a
  // Suspense boundary that opts the whole route out of static rendering,
  // discarding the server-fetched first page.
  return (
    <Suspense fallback={<ShopPageSkeleton />}>
      <ShopPageClient initialProducts={initialProducts} pageSize={limit} />
    </Suspense>
  );
}
