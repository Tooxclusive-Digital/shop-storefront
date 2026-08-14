import type { Product } from "@/features/Products/types/products";
import { isProductInStock } from "@/shared/utils/product-stock";

export type CollectionFiltersState = {
  colors: string[];
  sizes: string[];
  tags: string[];
  /** Empty = no availability filter applied (show everything). */
  availability: ("in_stock" | "out_of_stock")[];
  minPrice: string;
  maxPrice: string;
};

export type CollectionFilterMeta = {
  allColors: string[];
  allSizes: string[];
  allTags: string[];
};

export function extractColorsFromProducts(products: Product[]): string[] {
  const colors = new Set<string>();

  for (const p of products) {
    for (const attr of p.attributes ?? []) {
      const name = attr.name?.toLowerCase?.();
      if (!name) continue;

      if (name.includes("color") || name.includes("colour")) {
        for (const opt of attr.options ?? []) {
          if (opt) colors.add(String(opt));
        }
      }
    }
  }

  return Array.from(colors).sort((a, b) => a.localeCompare(b));
}

export function extractSizesFromProducts(products: Product[]): string[] {
  const sizes = new Set<string>();

  for (const p of products) {
    for (const attr of p.attributes ?? []) {
      const name = attr.name?.toLowerCase?.();
      if (!name) continue;

      if (name.includes("size")) {
        for (const opt of attr.options ?? []) {
          if (opt) sizes.add(String(opt));
        }
      }
    }
  }

  return Array.from(sizes).sort((a, b) => a.localeCompare(b));
}

export function extractTagsFromProducts(products: Product[]): string[] {
  const tags = new Set<string>();

  for (const p of products) {
    for (const tag of p.tags ?? []) {
      if (tag?.name) tags.add(String(tag.name));
    }
  }

  return Array.from(tags).sort((a, b) => a.localeCompare(b));
}

export function getCollectionFilterMeta(
  products: Product[]
): CollectionFilterMeta {
  return {
    allColors: extractColorsFromProducts(products),
    allSizes: extractSizesFromProducts(products),
    allTags: extractTagsFromProducts(products),
  };
}

function productMinPrice(p: Product): number {
  const sale = Number(p.sale_price);
  const regular = Number(p.regular_price);
  const candidates = [sale, regular, Number(p.price)].filter(
    (n) => Number.isFinite(n) && n > 0
  );
  return candidates.length > 0 ? Math.min(...candidates) : 0;
}

export function applyCollectionFilters(
  products: Product[],
  filters: CollectionFiltersState
): Product[] {
  const {
    colors: selectedColors,
    sizes: selectedSizes,
    tags: selectedTags,
    availability,
    minPrice,
    maxPrice,
  } = filters;

  const min = minPrice ? Number(minPrice) : null;
  const max = maxPrice ? Number(maxPrice) : null;

  return products.filter((p) => {
    if (selectedColors.length > 0) {
      const productColors = extractColorsFromProducts([p]);
      if (!productColors.some((c) => selectedColors.includes(c))) return false;
    }

    if (selectedSizes.length > 0) {
      const productSizes = extractSizesFromProducts([p]);
      if (!productSizes.some((s) => selectedSizes.includes(s))) return false;
    }

    if (selectedTags.length > 0) {
      const productTags = extractTagsFromProducts([p]);
      if (!productTags.some((t) => selectedTags.includes(t))) return false;
    }

    if (availability.length > 0) {
      const inStock = isProductInStock(p);
      const matches = availability.includes(
        inStock ? "in_stock" : "out_of_stock"
      );
      if (!matches) return false;
    }

    if (min != null || max != null) {
      const price = productMinPrice(p);
      if (min != null && price < min) return false;
      if (max != null && price > max) return false;
    }

    return true;
  });
}

export type CollectionSortOption =
  | "featured"
  | "alpha-asc"
  | "alpha-desc"
  | "price-asc"
  | "price-desc";

export function sortCollectionProducts(
  products: Product[],
  sortBy: CollectionSortOption
): Product[] {
  if (sortBy === "featured") return products;

  const sorted = [...products];
  switch (sortBy) {
    case "alpha-asc":
      sorted.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case "alpha-desc":
      sorted.sort((a, b) => b.name.localeCompare(a.name));
      break;
    case "price-asc":
      sorted.sort((a, b) => productMinPrice(a) - productMinPrice(b));
      break;
    case "price-desc":
      sorted.sort((a, b) => productMinPrice(b) - productMinPrice(a));
      break;
  }
  return sorted;
}
