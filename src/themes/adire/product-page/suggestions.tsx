"use client";

import type { ProductPageExtrasV1 } from "@/config/types/pages/Product/product-page.types";
import { useLinkedProductsQuery } from "@/features/Products/hooks/use-upsell-products";
import type { Product } from "@/features/Products/types/products";
import { getCategoryHref } from "@/shared/utils/getCategoryHref";
import { productCategoryTrail } from "@/shared/utils/category-trail";
import { isProductInStock } from "@/shared/utils/product-stock";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { useAppSelector } from "@/store/hooks";
import { selectRecentlyViewedItems } from "@/store/recentlyViewedSlice";
import { ProductRow } from "../product/product-row";

const MOST = 8;

/** Products the shop pairs with this one, then more from its category. */
export function GoesWellWith({
  product,
  related,
  title,
  skip = [],
}: {
  product: Product;
  related: Product[];
  title?: string;
  skip?: string[];
}) {
  const { data: paired = [] } = useLinkedProductsQuery(
    product.id,
    "cross_sell",
    true,
  );
  const seen = new Set([product.slug, ...skip]);
  const all = [...paired, ...related].filter(
    (p) => p?.slug && !seen.has(p.slug) && seen.add(p.slug),
  );
  // What can't be bought now goes last, whatever order it came in.
  const products = [
    ...all.filter(isProductInStock),
    ...all.filter((p) => !isProductInStock(p)),
  ].slice(0, MOST);
  const category = productCategoryTrail(product.categories).at(-1);

  return (
    <ProductRow
      title={title?.trim() || "Goes well with"}
      products={products}
      link={
        category
          ? { label: `All ${category.name}`, href: getCategoryHref(category) }
          : undefined
      }
    />
  );
}

/** What the shopper opened before this. */
export function RecentlyViewed({ slug }: { slug: string }) {
  const hydrated = useHydrated();
  const items = useAppSelector(selectRecentlyViewedItems);
  if (!hydrated) return null;

  const products = items
    .filter((i) => i.slug && i.slug !== slug)
    .slice(0, MOST)
    .map(
      (i) =>
        ({
          id: String(i.id),
          name: i.name,
          slug: i.slug,
          price: i.salePrice || i.regularPrice || "",
          regular_price: i.regularPrice ?? "",
          sale_price: i.salePrice ?? "",
          on_sale: i.onSale ?? false,
          price_html: i.priceHtml ?? "",
          average_rating: String(i.averageRating ?? 0),
          rating_count: i.ratingCount ?? 0,
          images: i.image ? [{ id: 0, src: i.image, alt: i.name }] : [],
          tags: [],
          categories: [],
        }) as unknown as Product,
    );
  // One on its own is a row with a hole in it.
  if (products.length < 2) return null;
  return <ProductRow title="You looked at" products={products} />;
}

/** Both rows, as the shop has set them. */
export function Suggestions({
  product,
  related,
  extras,
  skip,
}: {
  product: Product;
  related: Product[];
  extras?: ProductPageExtrasV1;
  /** Products already on the page: what a set is made of. */
  skip?: string[];
}) {
  return (
    <div className="flex flex-col gap-14 pt-14 pb-16 lg:gap-24 lg:pt-24 lg:pb-28">
      <GoesWellWith
        product={product}
        related={related}
        title={extras?.suggestionsTitle}
        skip={skip}
      />
      {extras?.recentlyViewed === false ? null : (
        <RecentlyViewed slug={product.slug} />
      )}
    </div>
  );
}
