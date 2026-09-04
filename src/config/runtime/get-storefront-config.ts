import "server-only";
import type { StorefrontConfigV1 } from "../types/types";
import {
  fetchRemoteStorefrontConfig,
  StorefrontConfigErrorCode,
} from "./runtime-config";

export async function getStorefrontConfig(): Promise<StorefrontConfigV1> {
  const forceLocal =
    process.env.NEXT_PUBLIC_FORCE_LOCAL_STORE_CONFIG === "true";

  if (forceLocal) {
    const preset =
      (process.env.NEXT_PUBLIC_LOCAL_STORE_PRESET as LocalPreset) ||
      "lsahome";
    return loadLocalStorefrontConfig(preset);
  }

  const result = await fetchRemoteStorefrontConfig();

  if (result.ok) {
    return result.data;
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

type LocalPreset =
  | "default"
  | "maintenance"
  | "not-found"
  | "andrea"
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
    case "lsahome": {
      const mod = await import("../stores/lsahome.json");
      return mod.default as StorefrontConfigV1;
    }
    // Venam has no store JSON of its own — it reuses the generic default
    // store and only overrides the theme key, so previewing it locally
    // shows venam's chrome around the same content every other
    // general-purpose theme renders. That's the point of the preview:
    // to compare themes, not configs.
    case "venam": {
      const mod = await import("../stores/default.json");
      const config = mod.default as StorefrontConfigV1;
      return {
        ...config,
        meta: { ...config.meta, themeKey: "venam" },
      } as StorefrontConfigV1;
    }
    default: {
      const mod = await import("../stores/default.json");
      return mod.default as StorefrontConfigV1;
    }
  }
}
