/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import type { Product } from "@/features/Products/types/products";
import {
  findSwatchHex,
  resolveColorSwatch,
} from "@/shared/constants/product-colors";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { useOptionPicks } from "@/features/Products/hooks/use-option-picks";
import {
  findVariation,
  normOption as norm,
  optionLabel,
  optionOf,
  optionStock,
  pickableOptions,
  pickedAttributes,
  type Picks,
} from "@/features/Products/lib/variant-options";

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
  /** The shopper has picked an option (rather than the page's defaults). */
  touched: boolean;
  effectiveColor: string | null;
  /** Each picked option under its own name, for the cart line. */
  selectedAttributes: Record<string, string>;
  /** The picks match no variant, so nothing can be added. */
  isUnavailable: boolean;
}

interface VariantSelectorProps {
  product: Product;
  onChange: (resolved: ResolvedVariant) => void;
}

/** lsahome's own variant selector — color swatches + pill buttons for
 * every other option, whatever it's called, no visual inheritance from
 * modave's VariantSelectors. Picking and variant matching come from the
 * shared variant-options rules every theme uses; price and stock
 * derivation stay here. */
export function VariantSelector({ product, onChange }: VariantSelectorProps) {
  // A link to one variant (?variant=<id>, as the Holiday Gift page's
  // design cards use) opens on that variant's options. An id this
  // product doesn't have is ignored.
  const variantId = useSearchParams()?.get("variant");
  const initialPicks = useMemo<Picks | undefined>(() => {
    if (!variantId) return undefined;
    const v = (product?.variations ?? []).find(
      (x: any) => String(x.id) === variantId,
    );
    if (!v) return undefined;
    return Object.fromEntries(
      pickableOptions(product?.attributes).map((a) => [
        a.name,
        optionOf(v, a.name) || null,
      ]),
    );
  }, [variantId, product]);
  const { options, colourOption, others, picks, pick, pickedColour, touched } =
    useOptionPicks(product?.attributes, undefined, initialPicks);
  const effectiveColor = pickedColour;
  // Gates resolveColorSwatch's CSS-keyword fallback — false during SSR
  // and the first client render, so the swatch color matches on both
  // and React doesn't hit a hydration mismatch on the inline style.
  const hydrated = useHydrated();

  // Null when the picks match no variant — never some other variant, or
  // the shopper pays for one option and gets another.
  const activeVariation = useMemo(
    () => findVariation((product.variations ?? []) as any[], picks),
    [product.variations, picks],
  );
  const isUnavailable =
    (product.variations?.length ?? 0) > 0 && !activeVariation;
  const selectedAttributes = useMemo(
    () => pickedAttributes(options, picks),
    [options, picks],
  );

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
      selectedAttributes,
      isUnavailable,
      touched,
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
    selectedAttributes,
    isUnavailable,
    touched,
  ]);

  // lsahome marks sold-out only; nearly gone reads as in stock here.
  const getOptionStockHint = (name: string, optionValue: string) =>
    optionStock(product.variations as any[], picks, name, optionValue) === "out"
      ? "out"
      : "in";

  if (!colourOption && others.length === 0) return null;

  return (
    <div className="flex flex-col gap-5">
      {colourOption ? (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              {optionLabel(colourOption.name)}:
            </span>
            <span className="text-sm font-medium text-foreground">
              {displayName(effectiveColor)}
            </span>
          </div>
          <div className="flex flex-wrap gap-3">
            {colourOption.options?.map((opt: string) => {
              const selected = norm(effectiveColor) === norm(opt);
              const swatch = resolveColorSwatch(
                opt,
                findSwatchHex(colourOption.optionSwatches, opt),
                hydrated,
              );
              const hint = getOptionStockHint(colourOption.name, opt);
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => pick(colourOption.name, opt)}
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

      {others.map((attr) => {
        const effective = picks[attr.name] ?? "";
        return (
          <div key={attr.name} className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {optionLabel(attr.name)}:
              </span>
              <span className="text-sm font-medium text-foreground">
                {displayName(effective)}
              </span>
            </div>
            <div className="flex flex-wrap gap-2">
              {attr.options?.map((opt: string) => {
                const selected = norm(effective) === norm(opt);
                const hint = getOptionStockHint(attr.name, opt);
                // A shade with a colour set shows a dot of it.
                const dot = findSwatchHex(attr.optionSwatches, opt);
                return (
                  <button
                    key={opt}
                    type="button"
                    // Selectable even when out of stock — picking it is
                    // what surfaces the sold-out state on the cart button
                    // below, rather than hiding the combination from the
                    // shopper entirely.
                    onClick={() => pick(attr.name, opt)}
                    aria-label={
                      hint === "out"
                        ? `${displayName(opt)} — out of stock`
                        : displayName(opt)
                    }
                    className={`inline-flex items-center rounded-full border px-8 py-3 text-sm font-medium transition-all ${
                      selected
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-background text-foreground hover:border-foreground/50"
                    } ${
                      hint === "out" && !selected
                        ? // Diagonal hatching marks it as sold out, without
                          // `disabled`, so the shopper can still tap it to
                          // surface the sold-out state on the cart button.
                          "text-muted-foreground/70 bg-[repeating-linear-gradient(45deg,var(--color-border)_0px,var(--color-border)_1px,transparent_1px,transparent_6px)]"
                        : ""
                    }`}
                  >
                    {dot ? (
                      <span
                        aria-hidden
                        className="mr-2 inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
                        style={{ backgroundColor: dot }}
                      />
                    ) : null}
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
