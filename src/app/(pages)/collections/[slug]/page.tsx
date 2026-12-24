/* eslint-disable @typescript-eslint/no-explicit-any */
import { Suspense } from "react";
import { Metadata } from "next";
import { notFound } from "next/navigation";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { getRequestBaseUrl } from "@/shared/seo/get-request-base-url";
import {
  listCollectionProducts,
  listStorefrontCategories,
} from "@/features/Collections/actions/get-collections";
import { CollectionPageClient } from "@/features/Collections/ui/collection-page-client";
import { collectionPageSkeletonFor } from "@/features/skeletons/collection-skeleton-for";
import { CollectionJsonLd } from "@/shared/seo/collection-json-ld";
import {
  CATEGORY_PAGE_SIZE,
  hasOrderedCategoryPage,
} from "@/themes/category-pages";

type PageProps = {
  params: Promise<{ slug: string }>;
};

// ✅ keep as a helper so both functions behave the same
async function loadCollectionPage(slug: string) {
  const config = await getStorefrontConfig();
  const data = await listCollectionProducts(slug, {
    perPage: CATEGORY_PAGE_SIZE,
    includeChildren: true,
    ...(hasOrderedCategoryPage(config.meta?.themeKey) && {
      order: "category" as const,
    }),
  });
  return { config, data };
}

function titleFromSlug(slug: string) {
  // "all-baths" -> "Baths"
  const pretty = slug
    .replace(/-/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .replace(/^All\s+/i, "");

  return pretty || "Collections";
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const { config, data } = await loadCollectionPage(slug);

  const hubTitle = titleFromSlug(slug);
  const storeName = config.store?.name ?? "Store";

  const baseUrl = await getRequestBaseUrl();
  // This page is /collections/<slug>. (/collections/hubs/<slug> is the
  // separate hub page; pointing here at it told search engines every
  // collection was a copy of a hub.)
  const canonical = baseUrl
    ? `${baseUrl}/collections/${encodeURIComponent(slug)}`
    : `/collections/${encodeURIComponent(slug)}`;

  if (!data) {
    return {
      title: `${hubTitle} | ${storeName}`,
      robots: { index: false, follow: false },
      alternates: { canonical },
    };
  }

  const category = data.category as any | undefined;

  const pageSeo = {
    title: category?.metaTitle ?? `${hubTitle} | ${storeName}`,
    description:
      category?.metaDescription ??
      category?.description ??
      `Explore our full ${hubTitle.toLowerCase()} collection at ${storeName}.`,
    ogImage: category?.imageUrl
      ? { url: category.imageUrl, alt: hubTitle }
      : undefined,
  };

  const base = await buildMetadata({
    globalSeo: config.seo,
    pageSeo,
  });

  return {
    ...base,
    alternates: { canonical },
  };
}

// ✅ child server component that suspends
async function CollectionPageContent({ slug }: { slug: string }) {
  const { config, data } = await loadCollectionPage(slug);

  if (!data?.category) return notFound();

  const [baseUrl, categories] = await Promise.all([
    getRequestBaseUrl(),
    hasOrderedCategoryPage(config.meta?.themeKey)
      ? listStorefrontCategories()
      : undefined,
  ]);

  const category = data.category as any;
  const categorySlug = (category?.slug ?? slug).toLowerCase();

  const jsonLdDescription =
    category?.metaDescription ?? category?.description ?? "";
  const jsonLdImage =
    category?.imageUrl ?? data.products?.[0]?.images?.[0]?.src ?? undefined;

  return (
    <>
      {/* ✅ JSON-LD is now server-rendered with correct baseUrl */}
      <CollectionJsonLd
        baseUrl={baseUrl}
        collection={{
          slug: categorySlug,
          name: category?.name ?? "Collection",
          description: jsonLdDescription,
          imageUrl: jsonLdImage,
        }}
        // Important: use the full unfiltered list from server
        products={data.products}
      />

      <CollectionPageClient
        category={category}
        products={data.products}
        collectionsConfig={config.pages?.collections} // UI-only (optional)
        categories={categories}
      />
    </>
  );
}

export default async function CollectionPage({ params }: PageProps) {
  const { slug } = await params;

  const config = await getStorefrontConfig();
  const themeKey = config.meta?.themeKey;

  const fallback = collectionPageSkeletonFor(themeKey);

  return (
    <Suspense fallback={fallback}>
      <CollectionPageContent slug={slug} />
    </Suspense>
  );
}
