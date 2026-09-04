import type { TopCategoriesSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import TopCategoriesClient from "./top-categories.client";
import { listStorefrontCategories } from "@/features/Collections/actions/get-collections";

export default async function TopCategories({
  config,
}: {
  config: TopCategoriesSectionV1;
}) {
  const limit = 12;
  const categories = await listStorefrontCategories({ limit });

  return <TopCategoriesClient config={config} categories={categories} />;
}
