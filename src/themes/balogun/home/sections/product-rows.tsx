import type {
  BestSellersProductsSectionV1,
  CategoryShowcaseSectionV1,
  LatestProductsSectionV1,
  OnSaleProductsSectionV1,
  ProductTabsSectionV1,
  ShopByPriceSectionV1,
} from "@/config/types/pages/Home/home-sections.types";
import { listStorefrontCategories } from "@/features/Collections/actions/get-collections";
import { listProducts } from "@/features/Products/actions/products";
import type { Product } from "@/features/Products/types/products";
import {
  bestSellers,
  latest,
  NEWEST,
  onSale,
  tabbedProducts,
  withOptions,
} from "../../../adire/home/home-products";
import { categoryHref } from "../../../adire/lib/categories";
import { isSaleName } from "../../../adire/lib/names";
import { priceBands } from "../../lib/price-bands";
import { PriceTabs, ProductRow, ProductTabs } from "../../parts";

/** Two rows of six on a laptop, or one that slides. */
const LIMIT = 12;

const everything = { label: "See all products", href: "/shop" };

export async function LatestProducts({
  config,
}: {
  config: LatestProductsSectionV1;
}) {
  return (
    <ProductRow
      title={config.title || "New in"}
      subtitle={config.subtitle}
      products={(await latest(config.limit ?? LIMIT)) as Product[]}
      link={{ label: "See all new products", href: "/shop?sort=newest" }}
    />
  );
}

export async function OnSaleProducts({
  config,
}: {
  config: OnSaleProductsSectionV1;
}) {
  const [products, categories] = await Promise.all([
    onSale(config.limit ?? LIMIT).then((p) => withOptions(p as Product[])),
    listStorefrontCategories(),
  ]);
  const sale = categories.find((c) => isSaleName(c.name));
  return (
    <ProductRow
      title={config.title || "On sale"}
      subtitle={config.subtitle}
      products={products}
      link={{
        label: "See the whole sale",
        href: sale ? categoryHref(sale) : "/shop?sale=on",
      }}
    />
  );
}

export async function BestSellers({
  config,
}: {
  config: BestSellersProductsSectionV1;
}) {
  const products = await withOptions(
    (await bestSellers(config.limit ?? LIMIT, config.windowDays)) as Product[],
  );
  return (
    <ProductRow
      title={config.title || "Best sellers"}
      subtitle={config.subtitle}
      products={products}
      link={everything}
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
    (await tabbedProducts(config, LIMIT)).map(async (tab) => ({
      ...tab,
      products: await withOptions(tab.products),
    })),
  );
  return (
    <ProductTabs
      title={config.title}
      subtitle={config.subtitle}
      tabs={tabs}
      link={everything}
    />
  );
}

export async function ShopByPrice({
  config,
}: {
  config: ShopByPriceSectionV1;
}) {
  const products = (await listProducts({ limit: NEWEST })) as Product[];
  const bands = priceBands(products, config.steps, config.limit ?? LIMIT);
  if (!bands.length) return null;
  return (
    <PriceTabs
      title={config.title || "Shop by price"}
      subtitle={config.subtitle}
      bands={bands}
    />
  );
}
