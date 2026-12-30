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
import { ProductViewed } from "@/features/integrations/ui/product-viewed";
import { ChatPageProduct } from "@/features/chat/ui/chat-page-product";
import {
  isLsahomeGiftBox,
  loadOtherGiftItems,
} from "@/themes/lsahome/holiday-gift/other-gift-items";
import { OtherGiftItems } from "@/themes/lsahome/holiday-gift/other-gift-items-section";
import { LsahomeBundleRails } from "@/themes/lsahome/product/ProductRecommendations/bundle-rails";
import { getTheme } from "@/themes/registry";
import { productBlurs } from "@/shared/photos/photo-blurs";
import { PhotoBlurProvider } from "@/shared/photos/photo-blur-context";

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

/** How many picks the related-products rail is filled with. */
const RELATED_LIMIT = 8;
/** Fewer than a row of picks from a category and its parent tops it up;
 * seven candles beat seven candles and whatever Fragrance lists first. */
const RELATED_ENOUGH = 4;

/**
 * Related picks from the product's most specific category first (Scented
 * Candle, not all of Fragrance), then its parents only when that category
 * can't fill a row. Taking the product's first category meant the hub, so
 * a candle was recommended whatever the hub listed first.
 */
async function listRelatedProducts(
  trail: { id: string | number }[],
  currentSlug: string,
) {
  const seen = new Set<string>([currentSlug]);
  const picks: Awaited<ReturnType<typeof listProducts>> = [];

  for (const category of [...trail].reverse()) {
    const batch = await listProducts({
      categoryId: String(category.id),
      limit: RELATED_LIMIT + 1,
      offset: 0,
    });
    for (const p of batch) {
      if (seen.has(p.slug)) continue;
      seen.add(p.slug);
      picks.push(p);
    }
    if (picks.length >= RELATED_ENOUGH) break;
  }

  return picks.slice(0, RELATED_LIMIT);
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

  const currency = config.store?.currency?.code ?? "NGN";

  const [reviews, relatedProducts, blurs] = await Promise.all([
    getProductReviews(product.id),
    listRelatedProducts(productCategoryTrail(product.categories), product.slug),
    productBlurs(product),
  ]);

  if (product.type === "bundle") {
    // lsahome's gift boxes carry its "Other gift items" (Holiday Gift).
    const [bundle, otherGifts] = await Promise.all([
      getBundleDetailBySlug(slug),
      isLsahomeGiftBox(product, config) ? loadOtherGiftItems() : [],
    ]);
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
          currency={currency}
          baseUrl={bundleBaseUrl && bundleBaseUrl.trim() ? bundleBaseUrl : null}
        />

        <BreadcrumbJsonLd
          items={[
            { name: "Home", url: bundleBaseUrl || "/" },
            {
              name: product.name,
              url: `${bundleBaseUrl}/products/${product.slug}`,
            },
          ]}
        />
        <PhotoBlurProvider blurs={blurs}>
          <BundlePageClient
            bundle={bundle}
            product={product}
            reviews={reviews}
            relatedProducts={relatedProducts}
            config={config}
            user={null}
            afterDetails={
              otherGifts.length ? <OtherGiftItems items={otherGifts} /> : null
            }
            recommendations={
              getTheme(config).key === "lsahome" ? (
                <LsahomeBundleRails
                  currentSlug={product.slug}
                  relatedProducts={relatedProducts}
                />
              ) : undefined
            }
          />
        </PhotoBlurProvider>
        <ProductViewed
          id={product.id}
          name={bundle.name}
          category={product.categories?.[0]?.name}
          price={bundle.priceRange.min}
          currency={currency}
        />
        <ChatPageProduct slug={product.slug} name={product.name} />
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
        currency={currency}
        baseUrl={baseUrl && baseUrl.trim() ? baseUrl : null}
      />

      <BreadcrumbJsonLd items={breadcrumbItems} />

      <PhotoBlurProvider blurs={blurs}>
        <ProductPageClient
          product={product}
          relatedProducts={relatedProducts}
          user={null}
          reviews={reviews}
          config={config}
        />
      </PhotoBlurProvider>
      <ProductViewed
        id={product.id}
        name={product.name}
        category={product.categories?.[0]?.name}
        price={Number(
          product.sale_price || product.regular_price || product.price || 0,
        )}
        currency={currency}
      />
      <ChatPageProduct slug={product.slug} name={product.name} />
    </>
  );
}
