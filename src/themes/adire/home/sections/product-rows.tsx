import type {
  BestSellersProductsSectionV1,
  CategoryShowcaseSectionV1,
  LatestProductsSectionV1,
  OnSaleProductsSectionV1,
  ProductTabsSectionV1,
} from "@/config/types/pages/Home/home-sections.types";
import { listStorefrontCategories } from "@/features/Collections/actions/get-collections";
import { listProducts } from "@/features/Products/actions/products";
import type { Product } from "@/features/Products/types/products";
import { categoryHref } from "../../lib/categories";
import { isSaleName } from "../../lib/names";
import { ProductRow, ProductTabs } from "../../parts";
import { bestSellers, latest, onSale, tabbedProducts } from "../home-products";

const LIMIT = 8;
const everything = { label: "See everything", href: "/shop" };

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
  const tabs = await tabbedProducts(config, LIMIT);
  return (
    <ProductTabs title={config.title} subtitle={config.subtitle} tabs={tabs} />
  );
}
