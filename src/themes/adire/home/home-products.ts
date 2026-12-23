import type { ProductTabsSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import {
  listBestSellerProducts,
  listOnSaleProducts,
} from "@/features/Products/actions/product-discovery";
import { listProducts } from "@/features/Products/actions/products";
import type { Product } from "@/features/Products/types/products";

/** How far back a home page looks for what a list left out. */
export const NEWEST = 100;

/**
 * Newest first, from the shop's own list: the same products as the
 * "latest" one, but with their colours and sizes.
 */
export const latest = (limit: number) => listProducts({ limit });

/** The backend sends more best sellers than it is asked for. */
export const bestSellers = async (limit: number, windowDays = 30) =>
  (await listBestSellerProducts({ limit, windowDays })).slice(0, limit);

export const onSale = (limit: number) => listOnSaleProducts({ limit });

/** The lists behind a section's tabs, without the empty ones. */
export async function tabbedProducts(
  config: ProductTabsSectionV1,
  usual: number,
) {
  const tabs = await Promise.all(
    (config.tabs ?? []).map(async (tab) => {
      const limit = tab.limit ?? usual;
      const products =
        tab.key === "onSale"
          ? await onSale(limit)
          : tab.key === "bestSellers"
            ? await bestSellers(limit, tab.windowDays)
            : await latest(limit);
      return {
        key: tab.key,
        label: tab.label,
        products: products as Product[],
      };
    }),
  );
  return tabs.filter((t) => t.products.length);
}

/**
 * The same products with their colours and sizes, which best sellers and
 * sale lists come without. Looked up among the shop's newest; any older
 * than those stay as they are.
 */
export async function withOptions(products: Product[]): Promise<Product[]> {
  if (!products.some((p) => !p.attributes?.length)) return products;
  const newest = (await listProducts({ limit: NEWEST })) as Product[];
  const byId = new Map(newest.map((p) => [String(p.id), p]));
  return products.map((p) => {
    const same = byId.get(String(p.id));
    return same
      ? { ...p, attributes: same.attributes, variations: same.variations }
      : p;
  });
}
