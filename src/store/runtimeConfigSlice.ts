/* eslint-disable @typescript-eslint/no-explicit-any */
// src/store/runtimeConfigSlice.ts
import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "./store";
import type { DisplayCurrencyOption } from "@/features/display-currency/display-currency";

export type QuickViewVariant = "V1" | "V2";

export type CurrencyConfig = {
  code: string; // "NGN", "USD"
  locale: string; // "en-NG"
  symbol?: string; // optional
  fractionDigits?: number; // optional override
};

export type RuntimeConfigState = {
  version: number;

  store?: { id?: string; name?: string };

  locale: string;
  currency: CurrencyConfig;

  /** Showing prices in a shopper's currency. `enabled` already accounts
   * for the theme, the customiser switch and whether any rates exist. */
  displayCurrency: {
    enabled: boolean;
    options: DisplayCurrencyOption[];
  };

  features: {
    quickViewEnabled: boolean;
    quickViewVariant: QuickViewVariant;
    quoteEnabled: boolean;
    /** The store's first WhatsApp number, digits only, when its WhatsApp
     *  chat is on: where "Chat with us" goes without the assistant. */
    whatsappPhone: string | null;
  };

  ui: {
    pricing: {
      showPriceInDetails: "always" | "loggedInOnly" | "never";
      priceRange?: boolean;
    };
    product: {
      showWishlistButton?: boolean;
      galleryVariant?: "V1" | "V2" | "V3";
      productDetails: {
        context: "CART" | "QUOTE";
        variant: "V1" | "V2";
        showInfoSections: boolean;
      };
      productCardVariant?: "DEFAULT" | "HOVER_ACTIONS";
    };
    account: {
      headerNav: {
        showRewardIcon: boolean;
        showWishlistIcon: boolean;
        showOurStoresIcon: boolean;
      };
    };
  };

  meta?: Record<string, any>;
};

export const runtimeConfigInitialState: RuntimeConfigState = {
  version: 1,
  store: undefined,
  locale: "en-NG",
  currency: { code: "NGN", locale: "en-NG", fractionDigits: 2 },
  displayCurrency: { enabled: false, options: [] },
  features: {
    quickViewEnabled: true,
    quickViewVariant: "V1",
    quoteEnabled: false,
    whatsappPhone: null,
  },
  ui: {
    pricing: {
      showPriceInDetails: "always",
      priceRange: false,
    },
    product: {
      showWishlistButton: true,
      galleryVariant: "V1",
      productDetails: {
        context: "CART",
        variant: "V1",
        showInfoSections: true,
      },
      productCardVariant: "DEFAULT",
    },
    account: {
      headerNav: {
        showRewardIcon: false,
        showWishlistIcon: false,
        showOurStoresIcon: false,
      },
    },
  },
  meta: {},
};

export function deepMerge<T extends Record<string, any>>(
  base: T,
  patch: Partial<T>,
): T {
  const out: any = { ...base };
  for (const k of Object.keys(patch)) {
    const v: any = (patch as any)[k];
    if (v && typeof v === "object" && !Array.isArray(v)) {
      out[k] = deepMerge(out[k] ?? {}, v);
    } else if (v !== undefined) {
      out[k] = v;
    }
  }
  return out;
}

const runtimeConfigSlice = createSlice({
  name: "runtimeConfig",
  initialState: runtimeConfigInitialState,
  reducers: {
    hydrateRuntimeConfig(
      state,
      action: PayloadAction<Partial<RuntimeConfigState>>,
    ) {
      const merged = deepMerge(state as any, action.payload as any);
      Object.assign(state, merged);
    },

    setLocale(state, action: PayloadAction<string>) {
      state.locale = action.payload;
      // if you want currency locale tied to locale:
      state.currency.locale = action.payload;
    },

    setCurrency(state, action: PayloadAction<Partial<CurrencyConfig>>) {
      state.currency = { ...state.currency, ...action.payload };
    },

    setFeatureFlag(
      state,
      action: PayloadAction<{
        key: keyof RuntimeConfigState["features"];
        value: RuntimeConfigState["features"][keyof RuntimeConfigState["features"]];
      }>,
    ) {
      const { key, value } = action.payload;
      (state.features as Record<string, any>)[key] = value;
    },

    setQuickViewVariant(state, action: PayloadAction<QuickViewVariant>) {
      state.features.quickViewVariant = action.payload;
    },
  },
});

export const {
  hydrateRuntimeConfig,
  setLocale,
  setCurrency,
  setFeatureFlag,
  setQuickViewVariant,
} = runtimeConfigSlice.actions;

export default runtimeConfigSlice.reducer;

// selectors
export const selectRuntimeConfig = (s: RootState) => s.runtimeConfig;
export const selectCurrency = (s: RootState) => s.runtimeConfig.currency;
export const selectLocale = (s: RootState) => s.runtimeConfig.locale;
export const selectQuickView = (s: RootState) => s.runtimeConfig.features;
export const selectThemeKey = (s: RootState) =>
  (s.runtimeConfig.meta?.themeKey as string | null | undefined) ?? null;
