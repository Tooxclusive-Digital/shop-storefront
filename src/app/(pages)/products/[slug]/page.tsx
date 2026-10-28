/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { cache } from "react";
import { ProductJsonLd } from "@/shared/seo/product-json-ld";
import { BreadcrumbJsonLd } from "@/shared/seo/breadcrumb-json-ld";
import { getCategoryHref } from "@/shared/utils/getCategoryHref";
import { productCategoryTrail } from "@/shared/utils/category-trail";
import { ProductPageClient } from "@/features/Products/ui/product-page-client";
import { BundlePageClient } from "@/features/Products/ui/ProductDetails/variants/Bundle/bundle-page-client";
import {
  getProductBySlugWithVariations as _getProductBySlugWithVariations,
  listProducts,
} from "@/features/Products/actions/products";
import { getBundleDetailBySlug } from "@/features/Products/actions/get-bundle-detail";
import { getProductReviews } from "@/features/reviews/actions/get-product-reviews";
import { productToSeo } from "@/shared/seo/product-to-seo";
import { buildMetadata } from "@/shared/seo/build-metadata";
import { getStorefrontConfig as _getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import { HydrationLoading } from "@/shared/ui/hydration-loading";
import { getRequestBaseUrl } from "@/shared/seo/get-request-base-url";

// ✅ Memoize to avoid double DB hit from generateMetadata + page render
const getProductBySlugWithVariations = cache(async (slug: string) => {
  return _getProductBySlugWithVariations(slug);
});

// ✅ Also memoize config to avoid double hit
const getStorefrontConfig = cache(async () => {
  return _getStorefrontConfig();
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;

  const [config, product] = await Promise.all([
    getStorefrontConfig(),
    getProductBySlugWithVariations(slug),
  ]);

  if (!product || Array.isArray(product)) {
    return {
      title: "Product not found",
      robots: { index: false, follow: false },
    };
  }

  const pageSeo = productToSeo(product);

  const base = await buildMetadata({
    globalSeo: config.seo,
    pageSeo,
  });

  // getRequestBaseUrl now returns "" for blocked hosts (railway), otherwise scheme://host
  const baseUrl = await getRequestBaseUrl();

  const canonical =
    baseUrl && baseUrl.trim()
      ? `${baseUrl}/products/${product.slug}`
      : `/products/${product.slug}`;

  return {
    ...base,
    alternates: { canonical },
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  const [config, product] = await Promise.all([
    getStorefrontConfig(),
    getProductBySlugWithVariations(slug),
  ]);

  if (!product || Array.isArray(product)) return notFound();

  // ✅ pick a “primary” category safely
  const primaryCategory =
    (product.categories ?? []).find((c: any) => c?.slug) ??
    product.categories?.[0];

  const [reviews, relatedProducts] = await Promise.all([
    getProductReviews(product.id),
    primaryCategory
      ? listProducts({
          categoryId: String(primaryCategory.id),
          limit: 8,
          offset: 0,
        })
      : Promise.resolve([]),
  ]);

  if (product.type === "bundle") {
    const bundle = await getBundleDetailBySlug(slug);
    if (!bundle) return notFound();

    const bundleBaseUrl = await getRequestBaseUrl();
    const bundleLogoUrl = config.theme?.assets?.logoUrl ?? "";
    const bundleStoreName = config.store?.name ?? "Store";

    // The bundle's own product row carries no price or stock of its own —
    // both come from its items — so search engines get the lowest bundle
    // price, and "in stock" only when every item has something to sell.
    const bundleInStock = bundle.components.every((c) =>
      c.variations.some((v) => v.stock_status !== "outofstock"),
    );
    const bundleForSeo = {
      ...product,
      price: String(bundle.priceRange.min),
      regular_price: String(bundle.priceRange.min),
      stock_status: bundleInStock ? "instock" : "outofstock",
      images: product.images?.length
        ? product.images
        : bundle.components
            .filter((c) => c.image?.src)
            .map((c) => ({ ...c.image!, alt: c.image!.alt ?? c.name })),
    } as typeof product;

    return (
      <>
        {bundleLogoUrl ? (
          <HydrationLoading
            logoUrl={bundleLogoUrl}
            storeName={bundleStoreName}
          />
        ) : null}

        <ProductJsonLd
          product={bundleForSeo}
          reviews={reviews}
          brandName={bundleStoreName}
          baseUrl={
            bundleBaseUrl && bundleBaseUrl.trim() ? bundleBaseUrl : null
          }
        />

        <BreadcrumbJsonLd
          items={[
            { name: "Home", url: (await getRequestBaseUrl()) || "/" },
            { name: product.name, url: `/products/${product.slug}` },
          ]}
        />
        <BundlePageClient
          bundle={bundle}
          product={product}
          reviews={reviews}
          relatedProducts={relatedProducts}
          config={config}
          user={null}
        />
      </>
    );
  }

  const baseUrl = await getRequestBaseUrl();

  const productUrl =
    baseUrl && baseUrl.trim()
      ? `${baseUrl}/products/${product.slug}`
      : `/products/${product.slug}`;

  // The same trail and links as the visible breadcrumb: the most specific
  // category and its parents, a hub at /collections/hubs/. Listing every
  // category the product is in told search engines it sat under each of
  // them in turn (Bath Linen, then Towels, then Bestsellers).
  const breadcrumbItems = [
    { name: "Home", url: baseUrl && baseUrl.trim() ? baseUrl : "/" },
    ...productCategoryTrail(product.categories).map((cat) => ({
      name: cat.name,
      url: `${baseUrl && baseUrl.trim() ? baseUrl : ""}${getCategoryHref(cat)}`,
    })),
    { name: product.name, url: productUrl },
  ];

  const logoUrl = config.theme?.assets?.logoUrl ?? "";
  const storeName = config.store?.name ?? "Store";

  return (
    <>
      {logoUrl ? (
        <HydrationLoading logoUrl={logoUrl} storeName={storeName} />
      ) : null}

      <ProductJsonLd
        product={product}
        reviews={reviews}
        brandName={storeName}
        baseUrl={baseUrl && baseUrl.trim() ? baseUrl : null}
      />

      <BreadcrumbJsonLd items={breadcrumbItems} />

      <ProductPageClient
        product={product}
        relatedProducts={relatedProducts}
        user={null}
        reviews={reviews}
        config={config}
      />
    </>
  );
}
