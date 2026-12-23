"use client";

import type { ProductPageExtrasV1 } from "@/config/types/pages/Product/product-page.types";
import type { Product } from "@/features/Products/types/products";
import { getCategoryHref } from "@/shared/utils/getCategoryHref";
import { productCategoryTrail } from "@/shared/utils/category-trail";
import { isProductInStock } from "@/shared/utils/product-stock";
import { useLastViewed } from "../../adire/product-page/suggestions";
import { ProductRow } from "../product/product-row";

const MOST = 12;

/** More from the shop, then what the shopper opened before this. */
export function Suggestions({
  product,
  products,
  extras,
  skip = [],
}: {
  product: Product;
  /** Best first. */
  products: Product[];
  extras?: ProductPageExtrasV1;
  /** Already on the page. */
  skip?: string[];
}) {
  const viewed = useLastViewed(product.slug);
  const seen = new Set([product.slug, ...skip]);
  const all = products.filter(
    (p) => p?.slug && !seen.has(p.slug) && seen.add(p.slug),
  );
  // What can't be bought now goes last, whatever order it came in.
  const shown = [
    ...all.filter(isProductInStock),
    ...all.filter((p) => !isProductInStock(p)),
  ].slice(0, MOST);
  const category = productCategoryTrail(product.categories).at(-1);

  return (
    <div className="flex flex-col gap-9 pt-9 pb-9 lg:gap-14 lg:pt-14 lg:pb-14">
      <ProductRow
        title={extras?.suggestionsTitle?.trim() || "You may also like"}
        products={shown}
        link={
          category
            ? {
                label: `See all in ${category.name}`,
                href: getCategoryHref(category),
              }
            : undefined
        }
      />
      {extras?.recentlyViewed === false || viewed.length < 2 ? null : (
        <ProductRow title="You looked at" products={viewed} />
      )}
    </div>
  );
}
