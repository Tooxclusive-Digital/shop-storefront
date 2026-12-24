// src/store/compareSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "./store";

/**
 * A product put aside to compare. Only enough to name and show it: its
 * price, stock and facts are fetched when it's compared, so a list kept
 * for a week never shows last week's price.
 */
export type CompareItem = {
  id: number | string;
  slug: string;
  name: string;
  image: string | null;
  /** What it is compared with: baskets with baskets. */
  kind: { id: string; name: string; href: string };
  addedAt: number;
};

export type CompareState = {
  items: CompareItem[];
  /** The kind whose list is open, on the bar and on the page. */
  openKind: string | null;
  /** The bar can be put away. Not kept between visits: a fresh page load
   *  with products still waiting shows it again. */
  trayDismissed: boolean;
};

export type CompareStateFromStorage = {
  items: CompareItem[];
};

/** Side by side, more than four of a kind stop being readable. */
export const MAX_COMPARED = 4;

const initialState: CompareState = {
  items: [],
  openKind: null,
  trayDismissed: false,
};

const isItem = (item: Partial<CompareItem> | null): item is CompareItem =>
  !!item?.slug && !!item.name && !!item.kind?.id;

const compareSlice = createSlice({
  name: "compare",
  initialState,
  reducers: {
    hydrateCompare(state, action: PayloadAction<CompareStateFromStorage>) {
      const items = Array.isArray(action.payload.items)
        ? action.payload.items.filter(isItem)
        : [];
      state.items = items;
      state.openKind = items[items.length - 1]?.kind.id ?? null;
      state.trayDismissed = false;
    },

    /** Ignored when its kind is full: the button says so first. */
    addCompare(
      state,
      action: PayloadAction<
        Omit<CompareItem, "addedAt"> & { addedAt?: number }
      >,
    ) {
      const item = action.payload;
      if (state.items.some((i) => i.slug === item.slug)) return;
      const alike = state.items.filter((i) => i.kind.id === item.kind.id);
      if (alike.length >= MAX_COMPARED) return;
      // Read left to right as picked. One put back keeps its old place.
      state.items.push({ ...item, addedAt: item.addedAt ?? Date.now() });
      state.items.sort((a, b) => a.addedAt - b.addedAt);
      state.openKind = item.kind.id;
      // Asking to compare brings the bar back.
      state.trayDismissed = false;
    },

    removeCompare(state, action: PayloadAction<{ slug: string }>) {
      state.items = state.items.filter((i) => i.slug !== action.payload.slug);
      if (!state.items.some((i) => i.kind.id === state.openKind)) {
        state.openKind = state.items[state.items.length - 1]?.kind.id ?? null;
      }
    },

    openCompareKind(state, action: PayloadAction<string>) {
      state.openKind = action.payload;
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
  openCompareKind,
  dismissCompareTray,
} = compareSlice.actions;

export default compareSlice.reducer;

// Selectors
export const selectCompareItems = (state: RootState) => state.compare.items;
export const selectCompareOpenKind = (state: RootState) =>
  state.compare.openKind;
export const selectCompareTrayDismissed = (state: RootState) =>
  state.compare.trayDismissed;
