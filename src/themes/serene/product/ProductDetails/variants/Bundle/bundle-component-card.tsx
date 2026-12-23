"use client";

import { useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import type {
  BundleComponentDetail,
  WooVariation,
} from "@/features/Products/types/products";
import {
  isColourOption,
  useBundleOptionSelection,
  type OptionState,
} from "@/features/Products/hooks/use-bundle-option-selection";
import {
  findSwatchHex,
  resolveColorSwatch,
} from "@/shared/constants/product-colors";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { useDisplayLineMoney } from "@/features/display-currency/hooks/use-display-money";
import { normOption, optionOf } from "@/features/Products/lib/variant-options";
import { cn } from "@/lib/utils";

/** Option names compared loosely, as the backend does: "Colour" is "color". */
export const sharedOptionKey = (name: string) =>
  normOption(name).replace(/\s+/g, " ").replace(/^colour$/, "color");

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

export function BundleComponentCard({
  id,
  component,
  step,
  unitLabel,
  sharedKeys = [],
  sharedPicks = {},
  onChange,
}: {
  /** DOM id, so the page can scroll to an item that still needs a choice. */
  id?: string;
  component: BundleComponentDetail;
  step: number;
  /** "1 of 2" when an item is ×2 or more and each unit is picked on its own. */
  unitLabel?: string;
  /** Options picked once for the whole bundle, above the items. */
  sharedKeys?: string[];
  sharedPicks?: Record<string, string>;
  onChange: (resolution: ComponentResolution) => void;
}) {
  const lineMoney = useDisplayLineMoney();
  const hydrated = useHydrated();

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

  const chosenLabel = [
    ...sharedAttrs.map((a) => sharedPicks[sharedOptionKey(a.name)]),
    ...pickers.map((a) => picks[a.name]),
  ]
    .filter(Boolean)
    .join(" · ");

  const status = !pickers.length && !sharedAttrs.length
    ? "Included"
    : missing.length
      ? `Choose a ${missing[0].toLowerCase()}`
      : unavailable
        ? "Not available in this combination"
        : outOfStock
          ? `Out of stock in ${chosenLabel}`
          : chosenLabel;

  const thumbnail = resolution.image;

  return (
    <li id={id} className="scroll-mt-28 rounded-lg border border-border p-4">
      <div className="flex gap-3 sm:gap-4">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-md bg-muted sm:h-20 sm:w-20">
          {thumbnail ? (
            <Image
              src={thumbnail}
              alt={component.name}
              fill
              sizes="80px"
              className="object-cover"
            />
          ) : null}
        </div>

        {/* Price beside the name where there's room, under it on phones. */}
        <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={cn(
                  "flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold",
                  ready
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground",
                )}
                aria-hidden
              >
                {ready ? <Check className="h-3 w-3" /> : step}
              </span>
              <Link
                href={`/products/${component.slug}`}
                className="truncate text-sm font-semibold hover:underline"
              >
                {component.name}
              </Link>
              {unitLabel ? (
                <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium">
                  {unitLabel}
                </span>
              ) : (
                component.quantity > 1 && (
                  <span className="shrink-0 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium">
                    ×{component.quantity}
                  </span>
                )
              )}
            </div>
            <p
              className={cn(
                "mt-1 text-xs",
                unavailable || outOfStock
                  ? "text-destructive"
                  : missing.length
                    ? "text-muted-foreground"
                    : "text-foreground",
              )}
            >
              {!pickers.length && !sharedAttrs.length && (
                <Check className="mr-1 inline h-3 w-3 align-[-2px]" />
              )}
              {status}
            </p>
          </div>

          <span className="shrink-0 text-sm font-medium tabular-nums sm:text-right">
            {resolution.unitPrice != null
              ? lineMoney(resolution.unitPrice, component.quantity)
              : fromPrice != null
                ? `From ${lineMoney(fromPrice, component.quantity)}`
                : null}
          </span>
        </div>
      </div>

      {pickers.length > 0 && (
        <div className="mt-4 space-y-4">
          {pickers.map((attr) => {
            const colour = isColourOption(attr.name);
            const picked = picks[attr.name];

            return (
              <div key={attr.name} className="space-y-2">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-medium uppercase tracking-wide text-muted-foreground">
                    {attr.name}
                  </span>
                  <span className="font-semibold">{picked ?? ""}</span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {attr.options.map((opt) => {
                    const state = optionState(attr.name, opt);
                    const selected =
                      !!picked && picked.toLowerCase() === opt.toLowerCase();

                    return colour ? (
                      <ColourSwatch
                        key={opt}
                        label={opt}
                        color={resolveColorSwatch(
                          opt,
                          findSwatchHex(attr.optionSwatches, opt),
                          hydrated,
                        )}
                        selected={selected}
                        state={state}
                        onClick={() => select(attr.name, opt)}
                      />
                    ) : (
                      <OptionPill
                        key={opt}
                        label={opt}
                        selected={selected}
                        state={state}
                        onClick={() => select(attr.name, opt)}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </li>
  );
}

// Out of stock and "not in this combination" both read as a diagonal
// strike — the convention shoppers know — and stay tappable: picking an
// unavailable one clears the conflicting picks rather than dead-ending.
function Strike({ state }: { state: OptionState }) {
  if (state === "in") return null;
  return (
    <>
      <span
        aria-hidden
        className="pointer-events-none absolute left-0 top-1/2 h-0.5 w-full rotate-45 bg-current opacity-70"
      />
      <span className="sr-only">
        {state === "out" ? "(out of stock)" : "(not available with your other choices)"}
      </span>
    </>
  );
}

export function OptionPill({
  label,
  selected,
  state,
  onClick,
}: {
  label: string;
  selected: boolean;
  state: OptionState;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "relative overflow-hidden rounded-full border px-4 py-1.5 text-sm transition-colors",
        selected
          ? "border-primary bg-primary font-semibold text-primary-foreground"
          : "border-border bg-background text-foreground hover:border-primary",
        state === "out" && "opacity-60",
        state === "unavailable" && "opacity-40",
      )}
    >
      {label}
      <Strike state={state} />
    </button>
  );
}

export function ColourSwatch({
  label,
  color,
  selected,
  state,
  onClick,
}: {
  label: string;
  color: string;
  selected: boolean;
  state: OptionState;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      aria-label={label}
      title={label}
      className={cn(
        "relative flex h-8 w-8 items-center justify-center overflow-hidden rounded-xs border transition",
        selected
          ? "border-primary ring-2 ring-primary/60"
          : "border-border hover:border-primary",
        state === "out" && "opacity-50",
        state === "unavailable" && "opacity-30",
      )}
    >
      <span
        className="h-full w-full rounded-xs"
        style={{ backgroundColor: color }}
      />
      <Strike state={state} />
    </button>
  );
}
