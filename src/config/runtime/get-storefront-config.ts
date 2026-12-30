import "server-only";
import { cache } from "react";
import type { StorefrontConfigV1 } from "../types/types";
import {
  fetchRemoteStorefrontConfig,
  StorefrontConfigErrorCode,
} from "./runtime-config";
import { applyAnnouncements } from "@/features/announcements/lib/announcements";
import { headers } from "next/headers";
import { PATH_HEADER, opensWhilePaused } from "@/features/preview/paused";

// Once per request: the layout, each generateMetadata and the page all ask
// for the config, and without this every call was its own backend request.
export const getStorefrontConfig = cache(loadStorefrontConfig);

async function loadStorefrontConfig(): Promise<StorefrontConfigV1> {
  const forceLocal =
    process.env.NEXT_PUBLIC_FORCE_LOCAL_STORE_CONFIG === "true";

  if (forceLocal) {
    const preset =
      (process.env.NEXT_PUBLIC_LOCAL_STORE_PRESET as LocalPreset) || "lsahome";
    return loadLocalStorefrontConfig(preset);
  }

  const result = await fetchRemoteStorefrontConfig();

  if (result.ok && result.data.meta?.paused && !(await pageStaysOpen())) {
    const closed = await loadLocalStorefrontConfig("maintenance");
    return {
      ...closed,
      ui: {
        ...closed.ui,
        systemPage: {
          kind: "maintenance",
          description:
            "Our shop is closed for a short while. Please check back soon.",
        },
      },
    };
  }

  if (result.ok) {
    // Dated announcements are decided here, per request (the layout is
    // dynamic): running ones only, with top bar messages in the bar.
    return applyAnnouncements(withRealLogo(result.data), new Date());
  }

  switch (result.code) {
    case StorefrontConfigErrorCode.DOMAIN_NOT_FOUND:
      return loadLocalStorefrontConfig("not-found");

    case StorefrontConfigErrorCode.CONFIG_NOT_PUBLISHED:
    case StorefrontConfigErrorCode.THEME_NOT_READY:
      return loadLocalStorefrontConfig("maintenance");

    case StorefrontConfigErrorCode.LOCALHOST_BLOCKED:
      return loadLocalStorefrontConfig("not-found");

    default:
      return loadLocalStorefrontConfig("default");
  }
}

/** A new shop starts with a grey box for a logo. Without one, every design
 *  writes the shop's name instead. */
function withRealLogo(config: StorefrontConfigV1): StorefrontConfigV1 {
  const isBox = (url?: string) => !!url?.includes("placehold.co");
  const { theme, footer } = config;
  if (!isBox(theme?.assets?.logoUrl) && !isBox(footer?.brand?.logoUrl))
    return config;
  return {
    ...config,
    theme:
      theme && isBox(theme.assets?.logoUrl)
        ? { ...theme, assets: { ...theme.assets, logoUrl: "" } }
        : theme,
    footer:
      footer?.brand && isBox(footer.brand.logoUrl)
        ? { ...footer, brand: { ...footer.brand, logoUrl: "" } }
        : footer,
  };
}

/** An order, an invoice or a payment, while the rest of the shop is offline. */
async function pageStaysOpen() {
  const path = (await headers()).get(PATH_HEADER);
  return !path || opensWhilePaused(path);
}

type LocalPreset =
  | "default"
  | "maintenance"
  | "not-found"
  | "andrea"
  | "calla"
  | "clair"
  | "serene"
  | "lsahome"
  | "venam";

export async function loadLocalStorefrontConfig(
  preset: LocalPreset,
): Promise<StorefrontConfigV1> {
  switch (preset) {
    case "maintenance": {
      const mod = await import("../stores/maintenance.json");
      return mod.default as StorefrontConfigV1;
    }
    case "not-found": {
      const mod = await import("../stores/not-found.json");
      return mod.default as StorefrontConfigV1;
    }
    case "andrea": {
      const mod = await import("../stores/andrea.json");
      return mod.default as StorefrontConfigV1;
    }
    case "calla": {
      const mod = await import("../stores/calla.json");
      return mod.default as StorefrontConfigV1;
    }
    case "clair": {
      const mod = await import("../stores/clair.json");
      return mod.default as StorefrontConfigV1;
    }
    case "lsahome": {
      const mod = await import("../stores/lsahome.json");
      return mod.default as StorefrontConfigV1;
    }
    case "venam": {
      const mod = await import("../stores/venam.json");
      return mod.default as StorefrontConfigV1;
    }
    default: {
      const mod = await import("../stores/default.json");
      return mod.default as StorefrontConfigV1;
    }
  }
}
