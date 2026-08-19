// src/store/compareSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "./store";

/** Everything the compare table renders, captured at add time so the
 *  table never needs to re-fetch the products it is comparing. */
export type CompareItem = {
  id: number | string;
  slug?: string;
  name: string;

  image?: string | null;

  // Numeric-style prices
  regularPrice?: string | null;
  salePrice?: string | null;
  onSale?: boolean;

  // HTML price (Woo price_html) for ranges / variable products
  priceHtml?: string | null;

  /** Undefined when the product carried no stock info either way. */
  inStock?: boolean;
  /** Colour option names, e.g. ["Green", "Brown"]. Empty for products
   *  with no colour attribute — the table renders a dash. */
  colors?: string[];

  /** Primary category name, e.g. "Bedding". */
  category?: string | null;
  averageRating?: number;
  ratingCount?: number;
  /** "simple" | "variable" | "bundle" — shown as a readable label. */
  productType?: string | null;

  /** The full product, kept so the compare table can open Quick View
   *  without refetching. Typed loosely for the same reason ProductCard's
   *  quickViewProduct is: it crosses the theme/feature boundary. */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  product?: any;

  addedAt: number;
};

export type CompareState = {
  items: CompareItem[];
  /** The tray is dismissible. Kept out of CompareStateFromStorage on
   *  purpose — dismissing is a per-visit gesture, so a fresh page load
   *  with items still queued should show the tray again. */
  trayDismissed: boolean;
};

export type CompareStateFromStorage = {
  items: CompareItem[];
};

/** The table is laid out in columns across the page, so more than four
 *  stops being readable — matches the reference design. */
export const MAX_COMPARE_ITEMS = 4;

const initialState: CompareState = {
  items: [],
  trayDismissed: false,
};

const normalizeItem = (
  item: Omit<CompareItem, "addedAt">,
): CompareItem => ({
  id: item.id,
  slug: item.slug,
  name: item.name,
  image: item.image ?? null,
  regularPrice: item.regularPrice ?? null,
  salePrice: item.salePrice ?? null,
  onSale: item.onSale ?? false,
  priceHtml: item.priceHtml ?? null,
  inStock: item.inStock,
  colors: item.colors ?? [],
  category: item.category ?? null,
  averageRating: item.averageRating,
  ratingCount: item.ratingCount,
  productType: item.productType ?? null,
  product: item.product ?? null,
  addedAt: Date.now(),
});

/** Same identity rule as recentlyViewed: prefer slug, fall back to id. */
const isSameProduct = (
  a: Pick<CompareItem, "id" | "slug">,
  b: Pick<CompareItem, "id" | "slug">,
) => (a.slug && b.slug ? a.slug === b.slug : a.id === b.id);

const compareSlice = createSlice({
  name: "compare",
  initialState,
  reducers: {
    hydrateCompare(state, action: PayloadAction<CompareStateFromStorage>) {
      state.items = Array.isArray(action.payload.items)
        ? action.payload.items
            .map((item) => normalizeItem(item))
            .slice(0, MAX_COMPARE_ITEMS)
        : [];
      state.trayDismissed = false;
    },

    addCompare(state, action: PayloadAction<Omit<CompareItem, "addedAt">>) {
      const payload = normalizeItem(action.payload);
      if (state.items.some((i) => isSameProduct(i, payload))) return;
      // Appends rather than prepends: the table reads left to right in
      // the order the shopper picked, which is what they expect.
      state.items = [...state.items, payload].slice(0, MAX_COMPARE_ITEMS);
      // Adding is an explicit request to compare, so it overrides an
      // earlier dismissal and brings the tray back.
      state.trayDismissed = false;
    },

    removeCompare(
      state,
      action: PayloadAction<Pick<CompareItem, "id" | "slug">>,
    ) {
      state.items = state.items.filter(
        (i) => !isSameProduct(i, action.payload),
      );
    },

    /** Add if absent, remove if present — what the card button needs. */
    toggleCompare(state, action: PayloadAction<Omit<CompareItem, "addedAt">>) {
      const payload = normalizeItem(action.payload);
      const exists = state.items.some((i) => isSameProduct(i, payload));
      if (exists) {
        state.items = state.items.filter((i) => !isSameProduct(i, payload));
        return;
      }
      if (state.items.length >= MAX_COMPARE_ITEMS) return;
      state.items = [...state.items, payload];
      state.trayDismissed = false;
    },

    clearCompare(state) {
      state.items = [];
      state.trayDismissed = false;
    },

    dismissCompareTray(state) {
      state.trayDismissed = true;
    },
  },
});

export const {
  hydrateCompare,
  addCompare,
  removeCompare,
  toggleCompare,
  clearCompare,
  dismissCompareTray,
} = compareSlice.actions;

export default compareSlice.reducer;

// Selectors
export const selectCompareItems = (state: RootState) => state.compare.items;
export const selectCompareCount = (state: RootState) =>
  state.compare.items.length;
export const selectCompareTrayDismissed = (state: RootState) =>
  state.compare.trayDismissed;
export const selectIsCompared =
  (id: number | string, slug?: string) => (state: RootState) =>
    state.compare.items.some((i) =>
      slug && i.slug ? i.slug === slug : i.id === id,
    );
