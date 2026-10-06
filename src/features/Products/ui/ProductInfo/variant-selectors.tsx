/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import {
  findSwatchHex,
  resolveColorSwatch,
} from "@/shared/constants/product-colors";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { ProductGalleryProps } from "@/features/Products/types/products";
import {
  normOption,
  optionLabel,
  optionStock,
  type Picks,
} from "@/features/Products/lib/variant-options";
import { Button } from "../../../../shared/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/shared/ui/select";

type WCProduct = ProductGalleryProps["product"];
type WCAttribute = NonNullable<WCProduct["attributes"]>[number];

interface VariantSelectorsProps {
  /** Shown as swatches. */
  colourOption: WCAttribute | null;
  /**
   * Shown as buttons, each under its own name: Size, Shade, Length…
   * A value with a colour set (a foundation shade) gets a dot of it
   * beside its name.
   */
  others: WCAttribute[];
  picks: Picks;
  onPick: (name: string, value: string) => void;
  variations?: WCProduct["variations"];
  /**
   * How the non-colour options show: a row of buttons (the default), or
   * a dropdown each, which keeps a long list of shades or lengths to one
   * line. Colour stays as swatches either way.
   */
  optionsAs?: "buttons" | "dropdown";
}

export function VariantSelectors({
  colourOption,
  others,
  picks,
  onPick,
  variations,
  optionsAs = "buttons",
}: VariantSelectorsProps) {
  // Gates resolveColorSwatch's CSS-keyword fallback — false during SSR
  // and the first client render, so the swatch color matches on both
  // and React doesn't hit a hydration mismatch on the inline style.
  const hydrated = useHydrated();

  const isPicked = (name: string, opt: string) =>
    normOption(picks[name]) === normOption(opt);

  // Stock hint (never disables, just signals state)
  const hintFor = (name: string, opt: string) =>
    optionStock(variations as any[], picks, name, opt);

  // ─── Shared option button ─────────────────────────────────────────────────
  const OptionButton = ({
    opt,
    selected,
    hint,
    swatch,
    onClick,
  }: {
    opt: string;
    selected: boolean;
    hint: "in" | "low" | "out";
    /** The value's own colour, for a shade: drawn as a dot before its name. */
    swatch?: string | null;
    onClick: () => void;
  }) => (
    <div className="flex flex-col items-center gap-1">
      <Button
        type="button"
        variant="outline"
        onClick={onClick}
        className={[
          "relative overflow-hidden px-5 py-2 border rounded-full text-sm transition-all",
          "hover:bg-primary hover:text-white",
          selected
            ? "border-primary bg-primary font-semibold border-none text-white"
            : "border-border bg-background text-primary",
          hint === "out" ? "opacity-60" : "",
          // Low stock keeps a quiet amber border rather than a badge —
          // enough to notice next to its neighbours, without the dot.
          hint === "low" && !selected ? "border-amber-400" : "",
        ].join(" ")}
      >
        {swatch ? (
          <span
            aria-hidden
            className="mr-1.5 inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
            style={{ backgroundColor: swatch }}
          />
        ) : null}
        {opt}
        {/* Out of stock reads as a diagonal strike through the whole
            pill, top-left to bottom-right — the convention shoppers
            already know from fashion retail. A bare dot carried no
            meaning without a legend, and colour alone left the state
            invisible to screen readers, hence the sr-only text. */}
        {hint === "out" && (
          <>
            <span
              aria-hidden
              className="pointer-events-none absolute left-0 top-1/2 h-0.5 w-full rotate-45 bg-current opacity-70"
            />
            <span className="sr-only">(out of stock)</span>
          </>
        )}
        {hint === "low" && <span className="sr-only">(low stock)</span>}
      </Button>
    </div>
  );

  return (
    <div className="flex flex-col space-y-5 my-3">
      {/* Colour selector */}
      {colourOption && (
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium uppercase tracking-wide text-muted-foreground">
              {optionLabel(colourOption.name)}
            </span>
            <span className="text-sm font-bold">
              {picks[colourOption.name]}
            </span>
          </div>

          <div className="flex flex-wrap gap-2 items-end">
            {colourOption.options?.map((opt) => {
              const selected = isPicked(colourOption.name, opt);
              const hint = hintFor(colourOption.name, opt);
              // The merchant's own hex when they have mapped this value
              // to their palette; the name-matching guess otherwise.
              const bg = resolveColorSwatch(
                opt,
                findSwatchHex(colourOption.optionSwatches, opt),
                hydrated,
              );

              return (
                <div key={opt} className="flex flex-col items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onPick(colourOption.name, opt)}
                    className={[
                      "h-9 w-9 rounded-xs border flex items-center justify-center transition",
                      "hover:scale-105 hover:border-primary",
                      selected
                        ? "border-primary ring-2 ring-primary/60"
                        : "border-border",
                      hint === "out" ? "opacity-50" : "",
                    ].join(" ")}
                    aria-label={opt}
                  >
                    <span
                      className="h-full w-full rounded-xs"
                      style={{ backgroundColor: bg }}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Every other option as a dropdown: label above, one line each */}
      {optionsAs === "dropdown" &&
        others.map((attr) => (
          <div key={attr.name} className="space-y-2">
            <label
              htmlFor={`option-${attr.name}`}
              className="block text-sm font-medium uppercase tracking-wide text-primary"
            >
              {optionLabel(attr.name)}
            </label>
            <Select
              value={picks[attr.name] ?? undefined}
              onValueChange={(v) => onPick(attr.name, v)}
            >
              <SelectTrigger
                id={`option-${attr.name}`}
                className="h-11! w-full max-w-xs rounded-xs bg-background"
              >
                {/* The picked value alone: the list's "sold out" notes
                    belong to the list, not the closed field. */}
                <SelectValue placeholder={`Choose ${optionLabel(attr.name)}`}>
                  {picks[attr.name]}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                {attr.options?.map((opt) => {
                  const hint = hintFor(attr.name, opt);
                  const dot = findSwatchHex(attr.optionSwatches, opt);
                  return (
                    <SelectItem key={opt} value={opt}>
                      {dot ? (
                        <span
                          aria-hidden
                          className="inline-block h-3.5 w-3.5 shrink-0 rounded-full border border-black/10"
                          style={{ backgroundColor: dot }}
                        />
                      ) : null}
                      <span
                        className={
                          hint === "out" ? "text-muted-foreground" : ""
                        }
                      >
                        {opt}
                        {hint === "out"
                          ? " — sold out"
                          : hint === "low"
                            ? " — few left"
                            : ""}
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </div>
        ))}

      {/* Every other option as buttons — Size, Shade, Length, whatever it's called */}
      {optionsAs === "buttons" &&
        others.map((attr) => (
          <div key={attr.name} className="space-y-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium uppercase tracking-wide text-primary">
                {optionLabel(attr.name)}
              </span>
              <span className="text-sm font-semibold">{picks[attr.name]}</span>
            </div>

            <div className="flex flex-wrap gap-2 items-end">
              {attr.options?.map((opt) => (
                <OptionButton
                  key={opt}
                  opt={opt}
                  selected={isPicked(attr.name, opt)}
                  hint={hintFor(attr.name, opt)}
                  swatch={findSwatchHex(attr.optionSwatches, opt)}
                  onClick={() => onPick(attr.name, opt)}
                />
              ))}
            </div>
          </div>
        ))}
    </div>
  );
}
