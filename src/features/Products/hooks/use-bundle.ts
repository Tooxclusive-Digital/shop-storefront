"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type {
  BundleComponentDetail,
  BundleDetail,
  Product,
  WooVariation,
} from "@/features/Products/types/products";
import {
  isColourOption,
  useBundleOptionSelection,
  type OptionState,
} from "@/features/Products/hooks/use-bundle-option-selection";
import { normOption, optionOf } from "@/features/Products/lib/variant-options";
import { gaEvent } from "@/features/integrations/config/ga";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addBundleToCartAndSync } from "@/store/cart-sync-thunk";

/**
 * What a bundle page decides, whichever theme draws it: which options are
 * picked for each item, what that costs, what still stops the sale, and
 * putting the set in the bag.
 */

// Same cap as the regular product page's stepper.
const MAX_QTY = 10;

/** Option names compared loosely, as the backend does: "Colour" is "color". */
export const sharedOptionKey = (name: string) =>
  normOption(name)
    .replace(/\s+/g, " ")
    .replace(/^colour$/, "color");

/** What one component contributes to the bundle, reported to the page. */
export type ComponentResolution = {
  variantId: string | null;
  /** Option names still to choose, e.g. ["Size"]. */
  missing: string[];
  /** Everything is picked, but no variant has that combination. */
  unavailable: boolean;
  outOfStock: boolean;
  /** The chosen variant's current price, per unit. */
  unitPrice: number | null;
  /** Its price before any sale, per unit. */
  regularUnitPrice: number | null;
  stock: number | null;
  image: string | null;
};

// `price` is the effective price the backend charges; sale_price alone
// can be set without being in effect.
const effectivePrice = (v: WooVariation) =>
  Number(v.price || v.regular_price || 0);

/** One item of the bundle: its own options, and what its picks come to. */
export function useBundleItem({
  component,
  sharedKeys = [],
  sharedPicks = {},
  onChange,
}: {
  component: BundleComponentDetail;
  /** Options picked once for the whole bundle, above the items. */
  sharedKeys?: string[];
  sharedPicks?: Record<string, string>;
  onChange: (resolution: ComponentResolution) => void;
}) {
  // Shared options (Size) are picked above the items: this card offers only
  // its own options, from the variants that match the shared picks.
  const sharedAttrs = useMemo(
    () =>
      component.attributes.filter((a) =>
        sharedKeys.includes(sharedOptionKey(a.name)),
      ),
    [component.attributes, sharedKeys],
  );
  const ownAttrs = useMemo(
    () =>
      component.attributes.filter(
        (a) => !sharedKeys.includes(sharedOptionKey(a.name)),
      ),
    [component.attributes, sharedKeys],
  );
  const missingShared = sharedAttrs
    .filter((a) => !sharedPicks[sharedOptionKey(a.name)])
    .map((a) => a.name);
  const sharedSig = JSON.stringify(
    sharedAttrs.map((a) => sharedPicks[sharedOptionKey(a.name)] ?? null),
  );
  const variations = useMemo(() => {
    if (!sharedAttrs.length) return component.variations;
    const picked = JSON.parse(sharedSig) as (string | null)[];
    if (picked.some((v) => !v)) return [];
    return component.variations.filter((v) =>
      sharedAttrs.every(
        (a, i) => optionOf(v, a.name) === normOption(picked[i]),
      ),
    );
  }, [component.variations, sharedAttrs, sharedSig]);

  const {
    pickers,
    picks,
    missing: ownMissing,
    activeVariation: ownVariation,
    image,
    optionState,
    select,
  } = useBundleOptionSelection(ownAttrs, variations);
  const missing = [...missingShared, ...ownMissing];
  const activeVariation = missingShared.length ? null : ownVariation;

  const unavailable = missing.length === 0 && !activeVariation;
  const outOfStock = activeVariation?.stock_status === "outofstock";
  const ready = !!activeVariation && !outOfStock;

  const resolution: ComponentResolution = {
    variantId: activeVariation ? String(activeVariation.id) : null,
    missing,
    unavailable,
    outOfStock,
    unitPrice: activeVariation ? effectivePrice(activeVariation) : null,
    regularUnitPrice: activeVariation
      ? Number(activeVariation.regular_price || activeVariation.price || 0)
      : null,
    stock:
      activeVariation?.manage_stock && activeVariation.stock_quantity != null
        ? Number(activeVariation.stock_quantity)
        : null,
    image: image ?? component.image?.src ?? null,
  };

  // Report up only when something the page uses actually changed.
  const resolutionKey = JSON.stringify(resolution);
  useEffect(() => {
    onChange(JSON.parse(resolutionKey) as ComponentResolution);
  }, [resolutionKey, onChange]);

  const fromPrice = useMemo(() => {
    const prices = component.variations
      .filter((v) => v.stock_status !== "outofstock")
      .map(effectivePrice)
      .filter((n) => n > 0);
    return prices.length ? Math.min(...prices) : null;
  }, [component.variations]);

  return {
    sharedAttrs,
    pickers,
    picks,
    missing,
    unavailable,
    outOfStock,
    ready,
    resolution,
    fromPrice,
    optionState,
    select,
  };
}

/** The whole bundle. `product` is its own product row, for its photos. */
export function useBundle(bundle: BundleDetail, product: Product) {
  const dispatch = useAppDispatch();
  const storeCurrency = useAppSelector((s) => s.runtimeConfig.currency.code);

  // One pick per unit: an item that's ×2 is two units, each with its own
  // card, so a pair of pillows can be two colours.
  const units = useMemo(
    () =>
      bundle.components.flatMap((component) => {
        const count = Math.max(1, component.quantity);
        return Array.from({ length: count }, (_, i) => ({
          unitId: `${component.componentProductId}:${i}`,
          component,
          card: { ...component, quantity: 1 },
          label: count > 1 ? `${i + 1} of ${count}` : undefined,
        }));
      }),
    [bundle.components],
  );

  // Options picked once for every item (e.g. Size), above the items.
  const sharedOptions = useMemo(
    () => bundle.sharedOptions ?? [],
    [bundle.sharedOptions],
  );
  const sharedKeys = useMemo(
    () => sharedOptions.map((o) => o.key),
    [sharedOptions],
  );
  const [sharedPicks, setSharedPicks] = useState<Record<string, string>>({});

  // Every value a shared option offers, and whether every item that has
  // the option can take it in stock.
  const sharedChoices = useMemo(
    () =>
      sharedOptions.map((option) => {
        const holders = bundle.components.filter((c) =>
          c.attributes.some((a) => sharedOptionKey(a.name) === option.key),
        );
        const values = new Map<string, string>();
        const swatches: { value: string; hex: string }[] = [];
        for (const c of holders) {
          const attr = c.attributes.find(
            (a) => sharedOptionKey(a.name) === option.key,
          )!;
          for (const v of attr.options) {
            if (!values.has(normOption(v))) values.set(normOption(v), v);
          }
          for (const sw of attr.optionSwatches ?? []) {
            if (sw.hex) swatches.push({ value: sw.value, hex: sw.hex });
          }
        }
        const stateOf = (value: string): OptionState => {
          let out = false;
          for (const c of holders) {
            const attr = c.attributes.find(
              (a) => sharedOptionKey(a.name) === option.key,
            )!;
            const matching = c.variations.filter(
              (v) => optionOf(v, attr.name) === normOption(value),
            );
            if (!matching.length) return "unavailable";
            if (matching.every((v) => v.stock_status === "outofstock"))
              out = true;
          }
          return out ? "out" : "in";
        };
        return {
          ...option,
          colour: isColourOption(option.name),
          values: [...values.values()],
          swatches,
          stateOf,
        };
      }),
    [sharedOptions, bundle.components],
  );

  const [resolutions, setResolutions] = useState<
    Record<string, ComponentResolution>
  >({});
  const [focusImage, setFocusImage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  // Bring an item's picture forward when the shopper changes its options —
  // but not for the first report each card makes on mount, or the page
  // would open on the last item's photo.
  const lastImages = useRef<Record<string, string | null>>({});
  const handleResolution = useCallback(
    (unitId: string, r: ComponentResolution) => {
      const seen = unitId in lastImages.current;
      if (seen && r.image && lastImages.current[unitId] !== r.image) {
        setFocusImage(r.image);
      }
      lastImages.current[unitId] = r.image;
      setResolutions((prev) => ({ ...prev, [unitId]: r }));
    },
    [],
  );
  const onChangeById = useMemo(
    () =>
      Object.fromEntries(
        units.map((u) => [
          u.unitId,
          (r: ComponentResolution) => handleResolution(u.unitId, r),
        ]),
      ),
    [units, handleResolution],
  );

  // The bundle's own photos first (the merchant's hero shot), then every
  // item's, then their variants' — deduped.
  const galleryImages = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    const push = (src?: string | null) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      out.push(src);
    };

    for (const img of product.images ?? []) push(img?.src);
    for (const c of bundle.components) {
      push(c.image?.src);
      for (const attr of c.attributes ?? []) {
        for (const o of attr.optionImages ?? []) {
          for (const img of o.images) push(img.src);
        }
      }
      for (const v of c.variations) {
        push(v.image?.src);
        for (const img of v.images ?? []) push(img?.src);
      }
    }
    return out;
  }, [product.images, bundle.components]);

  // The first thing still stopping the sale, and why — shared options
  // first, then the items in order, so the shopper is walked top to bottom.
  const blocker = useMemo(() => {
    const unpicked = sharedOptions.find((o) => !sharedPicks[o.key]);
    if (unpicked) {
      return {
        unitId: null,
        message: `Choose a ${unpicked.name.toLowerCase()} for the bundle`,
      };
    }
    for (const u of units) {
      const c = u.component;
      const r = resolutions[u.unitId];
      const { unitId } = u;
      if (!r) return { unitId, message: null };
      if (r.missing.length) {
        return {
          unitId,
          message: `Choose a ${r.missing[0].toLowerCase()} for ${c.name}`,
        };
      }
      if (r.unavailable) {
        return {
          unitId,
          message: `${c.name} isn't available in that combination`,
        };
      }
      if (r.outOfStock) {
        return { unitId, message: `${c.name} is out of stock in that option` };
      }
    }
    return null;
  }, [sharedOptions, sharedPicks, units, resolutions]);

  const ready = blocker === null;
  const isFixedPrice =
    bundle.priceMode === "fixed" && bundle.fixedPrice != null;

  // Priced as the backend prices it: each unit's current price, less the
  // bundle discount (to the kobo), or the bundle's one price for the set.
  const pricing = useMemo(() => {
    if (!ready) return null;
    let separately = 0;
    for (const u of units) separately += resolutions[u.unitId]?.unitPrice ?? 0;
    const total = isFixedPrice
      ? Number(bundle.fixedPrice)
      : Math.round(separately * (1 - bundle.discountPercent / 100) * 100) / 100;
    return { total, separately, saving: separately - total };
  }, [
    ready,
    units,
    resolutions,
    isFixedPrice,
    bundle.fixedPrice,
    bundle.discountPercent,
  ]);

  // The picks, one entry per item and variant with units per bundle.
  const selections = useMemo(() => {
    const grouped = new Map<
      string,
      { componentProductId: string; variantId: string; quantity: number }
    >();
    for (const u of units) {
      const variantId = resolutions[u.unitId]?.variantId;
      if (!variantId) continue;
      const key = `${u.component.componentProductId}:${variantId}`;
      const entry = grouped.get(key) ?? {
        componentProductId: u.component.componentProductId,
        variantId,
        quantity: 0,
      };
      entry.quantity += 1;
      grouped.set(key, entry);
    }
    return [...grouped.values()];
  }, [units, resolutions]);

  // How many whole bundles the stock allows; null when no item tracks stock.
  const maxBundles = useMemo(() => {
    const need = new Map<string, number>();
    const stock = new Map<string, number>();
    for (const u of units) {
      const r = resolutions[u.unitId];
      if (!r?.variantId || r.stock == null) continue;
      need.set(r.variantId, (need.get(r.variantId) ?? 0) + 1);
      stock.set(r.variantId, r.stock);
    }
    let max: number | null = null;
    for (const [variantId, n] of need) {
      const fits = Math.floor((stock.get(variantId) ?? 0) / n);
      max = max == null ? fits : Math.min(max, fits);
    }
    return max;
  }, [units, resolutions]);

  const qtyCap = Math.max(1, Math.min(MAX_QTY, maxBundles ?? MAX_QTY));
  const qty = Math.min(quantity, qtyCap);

  const pickShared = (key: string, value: string) =>
    setSharedPicks((prev) => ({ ...prev, [key]: value }));

  /** Puts the set in the bag. What went wrong, or null when nothing did. */
  const addToBag = async (): Promise<string | null> => {
    if (!ready || !pricing) return blocker?.message ?? null;

    setIsAdding(true);
    try {
      const result = await dispatch(
        addBundleToCartAndSync({
          bundleProductId: bundle.id,
          quantity: qty,
          selections,
        }),
      );

      if (addBundleToCartAndSync.rejected.match(result)) {
        const payload = result.payload as { message?: string } | undefined;
        return payload?.message ?? "Unable to add bundle to cart";
      }

      gaEvent("add_to_cart", {
        currency: storeCurrency,
        value: pricing.total * qty,
        items: [
          {
            item_id: product.id,
            item_name: bundle.name,
            price: pricing.total,
            quantity: qty,
          },
        ],
      });
      return null;
    } finally {
      setIsAdding(false);
    }
  };

  return {
    units,
    sharedKeys,
    sharedChoices,
    sharedPicks,
    pickShared,
    onChangeById,
    /** The picture of the item last changed. */
    focusImage,
    galleryImages,
    blocker,
    ready,
    isFixedPrice,
    pricing,
    maxBundles,
    qty,
    qtyCap,
    setQuantity,
    isAdding,
    addToBag,
  };
}
