/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useState } from "react";
import type { Product } from "@/features/Products/types/products";
import {
  findSwatchHex,
  resolveColorSwatch,
} from "@/shared/constants/product-colors";
import { useHydrated } from "@/shared/hooks/use-hydrated";

const norm = (s?: string | null) => (s ?? "").trim().toLowerCase();

/** Variant option values (e.g. colors, sizes) always render capitalized
 * in the UI, regardless of how they're cased in the backend data. */
const displayName = (s?: string | null) => {
  const trimmed = (s ?? "").trim();
  if (!trimmed) return trimmed;
  return trimmed
    .split(/\s+/)
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

/** Admin-defined "known" option names — same preset list modave's
 * variant-matching uses, so category-based attribute data (Color, Size,
 * Material, Style, Type) resolves the same way across themes. */
const OPTION_PRESETS = [
  { value: "Color", label: "Colour" },
  { value: "Size", label: "Size" },
  { value: "Material", label: "Material" },
  { value: "Style", label: "Style" },
  { value: "Type", label: "Type" },
] as const;

type PresetName = (typeof OPTION_PRESETS)[number]["value"];

export interface ResolvedVariant {
  activeVariation: any | null;
  regularPrice: string | number | null;
  salePrice: string | number | null;
  onSale: boolean;
  isInStock: boolean;
  maxQty: number;
  /** The active variation's OWN image (no hero fallback) — null when
   * this combination has no distinct photo, so the gallery can leave
   * itself as-is instead of snapping back to the hero image. */
  variantOwnImage: string | null;
  effectiveColor: string | null;
}

interface VariantSelectorProps {
  product: Product;
  onChange: (resolved: ResolvedVariant) => void;
}

/** lsahome's own variant selector — color swatches + pill buttons for
 * size/material/style/type, no visual inheritance from modave's
 * VariantSelectors. The variant-matching algorithm (selectionKey /
 * variationIndex / activeVariation / price / stock derivation) is
 * ported from modave's ProductDetailsCartOne since that's real business
 * logic, not UI — reimplemented here rather than imported so this stays
 * a single self-contained lsahome component. */
export function VariantSelector({ product, onChange }: VariantSelectorProps) {
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedExtras, setSelectedExtras] = useState<
    Partial<Record<PresetName, string | null>>
  >({});
  // Gates resolveColorSwatch's CSS-keyword fallback — false during SSR
  // and the first client render, so the swatch color matches on both
  // and React doesn't hit a hydration mismatch on the inline style.
  const hydrated = useHydrated();

  const { colorAttributes, sizeAttributes, extraAttributes } = useMemo(() => {
    const attrs = (product?.attributes ?? []) as any[];
    const byPreset = new Map<PresetName, any[]>();
    for (const p of OPTION_PRESETS) byPreset.set(p.value, []);

    for (const a of attrs) {
      const name = String(a?.name ?? "");
      const hit = OPTION_PRESETS.find(
        (p) =>
          norm(p.value) === norm(name) || norm(name).includes(norm(p.value)),
      );
      if (hit) byPreset.get(hit.value)!.push(a);
    }

    const extras: Partial<Record<PresetName, any>> = {};
    for (const p of OPTION_PRESETS) {
      if (p.value === "Color" || p.value === "Size") continue;
      const list = byPreset.get(p.value) ?? [];
      if (list.length) extras[p.value] = list[0];
    }

    return {
      colorAttributes: byPreset.get("Color") ?? [],
      sizeAttributes: byPreset.get("Size") ?? [],
      extraAttributes: extras,
    };
  }, [product]);

  const firstColor = colorAttributes[0]?.options?.[0] ?? null;
  const firstSize = sizeAttributes[0]?.options?.[0] ?? null;

  const effectiveColor = selectedColor ?? firstColor;
  const effectiveSize = selectedSize ?? firstSize;

  useEffect(() => {
    setSelectedExtras((prev) => {
      const next = { ...prev };
      let changed = false;
      (["Material", "Style", "Type"] as PresetName[]).forEach((k) => {
        const attr = extraAttributes[k] as any | undefined;
        const first = attr?.options?.[0] ?? null;
        if (attr && next[k] == null) {
          next[k] = first;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  }, [extraAttributes]);

  const selectionKey = useMemo(() => {
    const parts: string[] = [];
    for (const p of OPTION_PRESETS) {
      if (p.value === "Color") {
        parts.push(norm(effectiveColor));
        continue;
      }
      if (p.value === "Size") {
        parts.push(norm(effectiveSize));
        continue;
      }
      parts.push(norm(selectedExtras[p.value] ?? null));
    }
    return parts.join("|");
  }, [effectiveColor, effectiveSize, selectedExtras]);

  const variationIndex = useMemo(() => {
    const vars = (product.variations ?? []) as any[];
    const map = new Map<string, any>();

    for (const v of vars) {
      const attrs: any[] = v?.attributes ?? [];
      const getOpt = (preset: PresetName) => {
        const found = attrs.find((a) => {
          const n = norm(a?.name);
          return n === norm(preset) || n.includes(norm(preset));
        });
        return norm(found?.option ?? null);
      };
      map.set(OPTION_PRESETS.map((p) => getOpt(p.value)).join("|"), v);
    }

    return map;
  }, [product.variations]);

  const activeVariation = useMemo(() => {
    const variations = product.variations ?? [];
    if (variations.length === 0) return null;
    return variationIndex.get(selectionKey) ?? variations[0] ?? null;
  }, [variationIndex, selectionKey, product.variations]);

  const isInStock = useMemo(() => {
    const vAny = activeVariation as any | null;
    const pAny = product as any;

    // A variation only overrides the product when it actually carries
    // stock fields. Previously an `activeVariation` with none of them
    // still short-circuited the product-level checks below, so a
    // sold-out product rendered the full in-stock buy box.
    const variationHasStockInfo =
      vAny != null &&
      (vAny.manage_stock != null ||
        vAny.stock_status != null ||
        typeof vAny.stock === "number");

    if (variationHasStockInfo) {
      if (vAny.manage_stock) return Number(vAny.stock_quantity ?? 0) > 0;
      if (vAny.stock_status) return vAny.stock_status === "instock";
      if (typeof vAny.stock === "number") return vAny.stock > 0;
    }

    if (pAny?.manage_stock) return Number(pAny.stock_quantity ?? 0) > 0;
    if (pAny?.stock_status) return pAny.stock_status === "instock";
    // The collections `/grouped` endpoint returns a bare numeric `stock`
    // rather than stock_status — same shape isProductInStock handles.
    if (typeof pAny?.stock === "number") return pAny.stock > 0;
    return true;
  }, [activeVariation, product]);

  const maxQty = useMemo(() => {
    const vAny = activeVariation as any | null;
    const pAny = product as any;
    if (vAny?.manage_stock) return Number(vAny.stock_quantity ?? 0);
    if (pAny?.manage_stock) return Number(pAny.stock_quantity ?? 0);
    return 10;
  }, [activeVariation, product]);

  const { regularPrice, salePrice, onSale } = useMemo(() => {
    const vAny = activeVariation as any | null;
    const pAny = product as any;
    const finalRegular =
      vAny?.regular_price ||
      vAny?.price ||
      pAny?.regular_price ||
      pAny?.price ||
      null;
    const finalSale = vAny?.sale_price || pAny?.sale_price || null;
    const finalOnSale = (vAny?.on_sale || pAny?.on_sale) ?? false;
    return {
      regularPrice: finalRegular,
      salePrice: finalSale,
      onSale: finalOnSale,
    };
  }, [activeVariation, product]);

  const variantOwnImage = useMemo(() => {
    const av = activeVariation as any | null;
    if (!av) return null;
    return av.image?.src ?? null;
  }, [activeVariation]);

  useEffect(() => {
    onChange({
      activeVariation,
      regularPrice,
      salePrice,
      onSale,
      isInStock,
      maxQty,
      variantOwnImage,
      effectiveColor,
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeVariation,
    regularPrice,
    salePrice,
    onSale,
    isInStock,
    maxQty,
    variantOwnImage,
    effectiveColor,
  ]);

  const getOptionStockHint = (
    presetName: PresetName,
    optionValue: string,
  ): "out" | "in" => {
    const vars = (product.variations ?? []) as any[];
    if (vars.length === 0) return "in";

    const context: Record<string, string> = {};
    if (effectiveColor) context.color = norm(effectiveColor);
    if (effectiveSize) context.size = norm(effectiveSize);
    for (const key of ["Material", "Style", "Type"] as PresetName[]) {
      const v = selectedExtras[key];
      if (v) context[norm(key)] = norm(v);
    }
    context[norm(presetName)] = norm(optionValue);

    const matching = vars.filter((v) => {
      const attrs: any[] = v.attributes ?? [];
      return Object.entries(context).every(([k, desired]) => {
        const found = attrs.find((a) => {
          const n = norm(a?.name);
          return n === k || n.includes(k);
        });
        return norm(found?.option ?? null) === desired;
      });
    });

    if (matching.length === 0) return "in";

    const allOut = matching.every((v) => {
      if (typeof v.stock_status === "string")
        return v.stock_status === "outofstock";
      if (v.manage_stock) return Number(v.stock_quantity ?? 0) <= 0;
      return false;
    });

    return allOut ? "out" : "in";
  };

  const hasColor = colorAttributes.length > 0;
  const hasSize = sizeAttributes.length > 0;
  const extraKeys = (["Material", "Style", "Type"] as PresetName[]).filter(
    (k) => extraAttributes[k],
  );

  if (!hasColor && !hasSize && extraKeys.length === 0) return null;

  return (
    <div className="flex flex-col gap-5">
      {hasColor ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Colour:
            </span>
            <span className="text-sm font-medium text-foreground">
              {displayName(effectiveColor)}
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            {colorAttributes[0].options?.map((opt: string) => {
              const selected = norm(effectiveColor) === norm(opt);
              const swatch = resolveColorSwatch(
                opt,
                findSwatchHex(colorAttributes[0].optionSwatches, opt),
                hydrated,
              );
              const hint = getOptionStockHint("Color", opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setSelectedColor(opt)}
                  title={displayName(opt)}
                  aria-label={
                    hint === "out"
                      ? `Select ${displayName(opt)} — out of stock`
                      : `Select ${displayName(opt)}`
                  }
                  // Bigger box than the old h-7, and a plain 1px border
                  // that only goes to full black on selection — no fill
                  // ring, no checkmark. A larger swatch reads as its own
                  // material sample rather than a picked-out token, and
                  // dropping the check means the border alone has to
                  // carry the selected state, so it needs full contrast
                  // instead of the old low-contrast unselected tone.
                  //
                  // Sold-out gets the same diagonal hatch as the size
                  // pills, not just dimming — a solid colour swatch at
                  // 40% opacity can still read as "just a lighter
                  // shade" rather than "unavailable", where the hatch
                  // is unambiguous regardless of the underlying colour.
                  className={`relative h-9 w-9 rounded-sm border transition-all ${
                    selected
                      ? "border-2 border-foreground"
                      : "border-border hover:border-foreground/50"
                  }`}
                  style={{ backgroundColor: swatch }}
                >
                  {hint === "out" ? (
                    <span
                      aria-hidden
                      className="absolute inset-0 rounded-[1px] bg-[repeating-linear-gradient(45deg,rgba(0,0,0,0.35)_0px,rgba(0,0,0,0.35)_1px,transparent_1px,transparent_5px)]"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {hasSize ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Size:
            </span>
            <span className="text-sm font-medium text-foreground">
              {displayName(effectiveSize)}
            </span>
          </div>
          <div className="flex flex-wrap gap-2">
            {sizeAttributes[0].options?.map((opt: string) => {
              const selected = norm(effectiveSize) === norm(opt);
              const hint = getOptionStockHint("Size", opt);
              return (
                <button
                  key={opt}
                  type="button"
                  // Selectable even when out of stock — picking it is
                  // what surfaces the sold-out state on the cart button
                  // below, rather than hiding the combination from the
                  // shopper entirely.
                  onClick={() => setSelectedSize(opt)}
                  aria-label={
                    hint === "out"
                      ? `${displayName(opt)} — out of stock`
                      : displayName(opt)
                  }
                  className={`rounded-full border px-8 py-3 text-sm font-medium transition-all ${
                    selected
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-foreground hover:border-foreground/50"
                  } ${
                    hint === "out" && !selected
                      ? // Diagonal hatching still marks it as sold out —
                        // just no longer paired with `disabled`, so the
                        // shopper can still tap it to surface the
                        // sold-out state on the cart button below.
                        "text-muted-foreground/70 bg-[repeating-linear-gradient(45deg,var(--color-border)_0px,var(--color-border)_1px,transparent_1px,transparent_6px)]"
                      : ""
                  }`}
                >
                  {displayName(opt)}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {extraKeys.map((key) => {
        const attr = extraAttributes[key];
        const effective = selectedExtras[key] ?? attr.options[0] ?? "";
        return (
          <div key={key} className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {key}:
              </span>
              <span className="text-sm font-medium text-foreground">
                {displayName(effective)}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {attr.options?.map((opt: string) => {
                const selected = norm(effective) === norm(opt);
                const hint = getOptionStockHint(key, opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() =>
                      setSelectedExtras((p) => ({ ...p, [key]: opt }))
                    }
                    aria-label={
                      hint === "out"
                        ? `${displayName(opt)} — out of stock`
                        : displayName(opt)
                    }
                    className={`rounded-full border px-8 py-3 text-sm font-medium transition-all ${
                      selected
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background text-foreground hover:border-foreground/50"
                    } ${
                      hint === "out" && !selected
                        ? "text-muted-foreground/70 bg-[repeating-linear-gradient(45deg,var(--color-border)_0px,var(--color-border)_1px,transparent_1px,transparent_6px)]"
                        : ""
                    }`}
                  >
                    {displayName(opt)}
                  </button>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
