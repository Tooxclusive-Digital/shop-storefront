import type {
  BestSellersProductsSectionV1,
  CategoryShowcaseSectionV1,
  LatestProductsSectionV1,
  OnSaleProductsSectionV1,
  ProductTabsSectionV1,
} from "@/config/types/pages/Home/home-sections.types";
import { listStorefrontCategories } from "@/features/Collections/actions/get-collections";
import {
  listBestSellerProducts,
  listOnSaleProducts,
} from "@/features/Products/actions/product-discovery";
import { listProducts } from "@/features/Products/actions/products";
import type { Product } from "@/features/Products/types/products";
import { categoryHref } from "../../lib/categories";
import { isSaleName } from "../../lib/names";
import { ProductRow, ProductTabs } from "../../parts";

const LIMIT = 8;
const everything = { label: "See everything", href: "/shop" };

/**
 * Newest first, from the shop's own list: the same products as the
 * "latest" one, but with their colours and sizes.
 */
const latest = (limit: number) => listProducts({ limit });

/** The backend sends more best sellers than it is asked for. */
const bestSellers = async (limit: number, windowDays = 30) =>
  (await listBestSellerProducts({ limit, windowDays })).slice(0, limit);

const onSale = (limit: number) => listOnSaleProducts({ limit });

export async function LatestProducts({
  config,
}: {
  config: LatestProductsSectionV1;
}) {
  const products = await latest(config.limit ?? LIMIT);
  return (
    <ProductRow
      title={config.title || "New in"}
      subtitle={config.subtitle}
      products={products as Product[]}
      link={everything}
    />
  );
}

export async function OnSaleProducts({
  config,
}: {
  config: OnSaleProductsSectionV1;
}) {
  const [products, categories] = await Promise.all([
    onSale(config.limit ?? LIMIT),
    listStorefrontCategories(),
  ]);
  const sale = categories.find((c) => isSaleName(c.name));
  return (
    <ProductRow
      title={config.title || "On sale"}
      subtitle={config.subtitle}
      products={products as Product[]}
      link={
        sale
          ? { label: "See the whole sale", href: categoryHref(sale) }
          : undefined
      }
    />
  );
}

export async function BestSellers({
  config,
}: {
  config: BestSellersProductsSectionV1;
}) {
  const products = await bestSellers(config.limit ?? LIMIT, config.windowDays);
  return (
    <ProductRow
      title={config.title || "Best sellers"}
      subtitle={config.subtitle}
      products={products as Product[]}
    />
  );
}

export async function CategoryShowcase({
  config,
}: {
  config: CategoryShowcaseSectionV1;
}) {
  if (!config.categoryId) return null;
  const products = await listProducts({
    categoryId: config.categoryId,
    limit: config.limit ?? LIMIT,
  });
  return (
    <ProductRow
      title={config.title}
      subtitle={config.subtitle}
      products={products as Product[]}
      grid={config.display === "grid"}
      link={
        config.categorySlug
          ? { label: "See all", href: `/collections/${config.categorySlug}` }
          : undefined
      }
    />
  );
}

export async function TabbedProducts({
  config,
}: {
  config: ProductTabsSectionV1;
}) {
  const tabs = await Promise.all(
    (config.tabs ?? []).map(async (tab) => {
      const limit = tab.limit ?? LIMIT;
      const products =
        tab.key === "onSale"
          ? await onSale(limit)
          : tab.key === "bestSellers"
            ? await bestSellers(limit, tab.windowDays)
            : await latest(limit);
      return { label: tab.label, products: products as Product[] };
    }),
  );
  return (
    <ProductTabs
      title={config.title}
      subtitle={config.subtitle}
      tabs={tabs.filter((t) => t.products.length)}
    />
  );
}
