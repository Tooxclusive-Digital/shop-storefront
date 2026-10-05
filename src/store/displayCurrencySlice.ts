import { createSlice, PayloadAction } from "@reduxjs/toolkit";

/**
 * The currency the shopper picked to view prices in, or null for the
 * store's own.
 *
 * `initial` is what the server rendered with (the display_currency cookie,
 * preloaded in AppProviders) and never changes; `selected` is live. Prices
 * render with `initial` while hydrating, so a first-visit auto-detect that
 * fires before a later Suspense boundary hydrates can't make that
 * boundary's HTML disagree with the server's (see useDisplayCurrency).
 */
export type DisplayCurrencyState = {
  initial: string | null;
  selected: string | null;
};

const initialState: DisplayCurrencyState = { initial: null, selected: null };

const displayCurrencySlice = createSlice({
  name: "displayCurrency",
  initialState,
  reducers: {
    setDisplayCurrency(state, action: PayloadAction<string | null>) {
      state.selected = action.payload;
    },
  },
});

export const { setDisplayCurrency } = displayCurrencySlice.actions;
export default displayCurrencySlice.reducer;
