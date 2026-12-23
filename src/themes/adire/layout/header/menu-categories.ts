"use server";

import {
  listStorefrontCategories,
  type StorefrontCategory,
} from "@/features/Collections/actions/get-collections";

/** The shop's categories, for the pictures and counts in the phone menu. */
export async function getMenuCategories(): Promise<StorefrontCategory[]> {
  return listStorefrontCategories();
}
