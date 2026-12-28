import "server-only";
import type {
  BestSellersProductsSectionV1,
  LatestProductsSectionV1,
  OnSaleProductsSectionV1,
} from "@/config/types/pages/Home/home-sections.types";
import { listProducts } from "@/features/Products/actions/products";
import type { Product } from "@/features/Products/types/products";
import { bestSellers, onSale } from "@/themes/adire/home/home-products";

/** The homepage sections the booking themes draw as their shop. */
export type ShopSectionConfig =
  | LatestProductsSectionV1
  | BestSellersProductsSectionV1
  | OnSaleProductsSectionV1;

/** The products behind a shop section, as the merchant set it up. */
export async function shopProducts(
  config: ShopSectionConfig,
  usual: number,
): Promise<Product[]> {
  const limit = config.limit ?? usual;
  if (config.type === "bestSellersProducts")
    return (await bestSellers(limit, config.windowDays)) as Product[];
  if (config.type === "onSaleProducts")
    return (await onSale(limit)) as Product[];
  return (await listProducts({
    limit,
    categoryId: config.categoryId,
  })) as Product[];
}
