import type { RuntimeConfigState } from "@/store/runtimeConfigSlice";
import { StorefrontConfigV1 } from "../types/types";
import { DISPLAY_CURRENCY_THEMES } from "@/features/display-currency/display-currency";
import { DEFAULT_THEME_KEY } from "@/themes/theme-keys";

// Shared by the server-side store preload (AppProviders) and the client
// hydrator effect so both compute the exact same shape from the same
// input — divergence here is what causes SSR/client hydration mismatches.
export function buildRuntimeConfigPayload(
  config: StorefrontConfigV1,
): Partial<RuntimeConfigState> {
  return {
    version: config.version ?? 1,
    store: config.store,
    locale: config?.store.locale ?? "en-NG",
    currency: {
      code: config?.store.currency?.code ?? "NGN",
      locale: config?.store.currency?.locale ?? "en-NG",
      fractionDigits: config?.store.currency?.fractionDigits ?? 2,
    },
    displayCurrency: buildDisplayCurrency(config),
    features: {
      quickViewEnabled: config?.ui?.quickView?.enabled !== false,
      quickViewVariant: config?.ui?.quickView?.detailsVariant ?? "V1",
      quoteEnabled: config?.header?.nav?.icons?.quote === true,
      whatsappPhone: whatsappPhoneOf(config),
    },
    ui: {
      pricing: {
        showPriceInDetails: config.ui?.pricing?.showPriceInDetails ?? "always",
        priceRange: config.ui?.pricing?.priceRange ?? false,
      },
      product: {
        showWishlistButton: config.ui?.product?.showWishlistButton ?? true,
        galleryVariant: config.ui?.product?.galleryVariant ?? "V1",
        productDetails: {
          context: config.ui?.product?.productDetails?.context ?? "CART",
          variant: config.ui?.product?.productDetails?.variant ?? "V1",
          showInfoSections:
            config.ui?.product?.productDetails?.showInfoSections ?? true,
        },
        productCardVariant:
          config.ui?.product?.productCardVariant ?? "DEFAULT",
      },
      account: {
        headerNav: {
          showRewardIcon:
            config.ui?.account?.headerNav?.showRewardIcon ?? false,
          showWishlistIcon:
            config.ui?.account?.headerNav?.showWishlistIcon ?? false,
          showOurStoresIcon:
            config.ui?.account?.headerNav?.showOurStoresIcon ?? false,
        },
      },
    },
    meta: {
      themeKey: config.meta?.themeKey ?? null,
    },
  };
}

// Off unless the theme has a slot for the selector, the merchant hasn't
// switched it off in the customiser, and the store offers at least one
// currency with a rate. Without the selector there's no conversion at
// all — converting with no way to switch back would only confuse.
function buildDisplayCurrency(
  config: StorefrontConfigV1,
): RuntimeConfigState["displayCurrency"] {
  const storeCode = config?.store.currency?.code ?? "NGN";
  const options = (config?.store.displayCurrencies ?? []).filter(
    (o) => o.code !== storeCode && Number.isFinite(o.rate) && o.rate > 0,
  );
  const themeKey = config.meta?.themeKey ?? DEFAULT_THEME_KEY;

  return {
    enabled:
      options.length > 0 &&
      DISPLAY_CURRENCY_THEMES.has(themeKey) &&
      config?.header?.nav?.icons?.currency !== false,
    options,
  };
}

function whatsappPhoneOf(config: StorefrontConfigV1): string | null {
  const whatsapp = config.footer?.whatsapp;
  if (!whatsapp?.enabled) return null;
  const phone = whatsapp.agents?.[0]?.phone?.replace(/\D/g, "");
  return phone || null;
}
