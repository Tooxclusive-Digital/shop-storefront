"use server";

import { listCollectionProducts } from "@/features/Collections/actions/get-collections";
import { searchProductsQuickAction } from "@/features/Products/actions/search-products";
import type { Product } from "@/features/Products/types/products";

/** The first few products for what is typed, in one category or them all. */
export async function quickSearch(
  words: string,
  category: string | null,
): Promise<Product[]> {
  const search = words.trim();
  if (!search) return [];
  if (!category) return (await searchProductsQuickAction(search)) ?? [];
  const found = await listCollectionProducts(category, { search, perPage: 6 });
  return found.products ?? [];
}
