"use client";

import type { FacadeComponents } from "@/themes/theme-client-context";
import type { ShopPageProps } from "@/features/Shop/ui/shop-page-client";
import { useProductList } from "../../adire/category/use-product-list";
import { ProductList } from "./product-list";

/** A category's page. */
export function CategoryPage({
  category,
  products,
  collectionsConfig,
  categories,
}: React.ComponentProps<FacadeComponents["CollectionPageClient"]>) {
  const list = useProductList({
    slug: category.slug,
    first: products,
    categories,
  });
  return (
    <ProductList
      list={list}
      name={category.name}
      description={category.description || category.metaDescription}
      afterHtml={category.afterContentHtml}
      ui={collectionsConfig?.ui}
    />
  );
}

/** Everything the shop sells. The header has its categories. */
export function ShopPage({
  initialProducts,
  pageSize,
  categories,
}: ShopPageProps) {
  const list = useProductList({
    slug: null,
    first: initialProducts,
    firstSize: pageSize,
    categories,
  });
  return <ProductList list={list} name="All products" inside={false} />;
}
