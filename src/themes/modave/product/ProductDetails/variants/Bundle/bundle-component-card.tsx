"use client";

import Image from "next/image";
import Link from "next/link";
import { Check } from "lucide-react";
import type { BundleComponentDetail } from "@/features/Products/types/products";
import {
  isColourOption,
  type OptionState,
} from "@/features/Products/hooks/use-bundle-option-selection";
import {
  sharedOptionKey,
  useBundleItem,
  type ComponentResolution,
} from "@/features/Products/hooks/use-bundle";
import {
  findSwatchHex,
  resolveColorSwatch,
} from "@/shared/constants/product-colors";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { useDisplayLineMoney } from "@/features/display-currency/hooks/use-display-money";
import { cn } from "@/lib/utils";

export function BundleComponentCard({
  id,
  component,
  step,
  unitLabel,
  sharedKeys,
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

  const {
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
  } = useBundleItem({ component, sharedKeys, sharedPicks, onChange });

  const chosenLabel = [
    ...sharedAttrs.map((a) => sharedPicks[sharedOptionKey(a.name)]),
    ...pickers.map((a) => picks[a.name]),
  ]
    .filter(Boolean)
    .join(" · ");

  const status =
    !pickers.length && !sharedAttrs.length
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
        {state === "out"
          ? "(out of stock)"
          : "(not available with your other choices)"}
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
