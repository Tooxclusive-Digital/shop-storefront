// src/features/Shop/ui/shop-filters-sidebar.tsx
"use client";

import { Button } from "@/shared/ui/button";
import { Checkbox } from "@/shared/ui/checkbox";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/sheet";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/shared/ui/accordion";
import { IoFilterSharp, IoClose } from "react-icons/io5";
import { resolveColorSwatch } from "@/shared/constants/product-colors";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { useMoney } from "@/shared/hooks/use-money";
import { formatMoney as formatAmount } from "@/shared/utils/format-money";
import { useDisplayCurrency } from "@/features/display-currency/hooks/use-display-currency";
import { DisplayCurrencySelector } from "@/features/display-currency/ui/display-currency-selector";

export type ShopFiltersState = {
  colors: string[];
  sizes: string[];
  tags: string[];
  minPrice?: number | null;
  maxPrice?: number | null;
};

export type ShopFilterMeta = {
  allColors: string[];
  allSizes: string[];
  allTags: string[];
  /**
   * How many products each option would match. Shown beside the label so
   * a shopper can see a facet returns nothing before ticking it, rather
   * than selecting it and landing on an empty grid.
   */
  counts?: {
    colors: Record<string, number>;
    sizes: Record<string, number>;
    tags: Record<string, number>;
  };
  priceMin: number;
  priceMax: number;
};

interface ShopFiltersSidebarProps {
  meta: ShopFilterMeta;
  filters: ShopFiltersState;
  onChange: (next: ShopFiltersState) => void;
}

export function ShopFiltersSidebar({
  meta,
  filters,
  onChange,
}: ShopFiltersSidebarProps) {
  const { allColors, allSizes, allTags, counts, priceMin, priceMax } = meta;

  /** Count for a facet option, or undefined when counts are unavailable. */
  const countOf = (group: "colors" | "sizes" | "tags", key: string) =>
    counts?.[group]?.[key];
  const { colors, sizes, tags, minPrice, maxPrice } = filters;

  const formatMoney = useMoney();
  const { enabled: currencyEnabled, active: displayCurrency } =
    useDisplayCurrency();
  // The range in the shopper's currency when they've picked one: a plain
  // conversion, rounded, since it labels a range rather than a price
  // (product prices get the .99 ending; 0 would read as 0.99 here).
  // Filtering itself stays in the store's own prices.
  const priceLabel = (value: number) =>
    displayCurrency
      ? formatAmount(
          Math.round(value * displayCurrency.rate),
          displayCurrency.code,
          0,
        )
      : formatMoney(value);
  // Gates resolveColorSwatch's CSS-keyword fallback — false during SSR
  // and the first client render, so the swatch color matches on both
  // and React doesn't hit a hydration mismatch on the inline style.
  const hydrated = useHydrated();

  // null means "not filtered", so the slider falls back to the catalogue
  // bounds — that way the thumbs sit at the ends rather than at zero.
  const effectiveMin = minPrice ?? priceMin;
  const effectiveMax = maxPrice ?? priceMax;

  /** Position along the track, guarding the zero-width case where every
   *  product costs the same. */
  const pctOf = (value: number) =>
    priceMax > priceMin
      ? ((value - priceMin) / (priceMax - priceMin)) * 100
      : 0;

  const update = (patch: Partial<ShopFiltersState>) =>
    onChange({ ...filters, ...patch });

  const toggleInArray = (list: string[], value: string): string[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const reset = () => {
    update({ colors: [], sizes: [], tags: [], minPrice: null, maxPrice: null });
  };

  const activeCount =
    colors.length +
    sizes.length +
    tags.length +
    (minPrice != null ? 1 : 0) +
    (maxPrice != null ? 1 : 0);

  const activeChips: {
    type: "Color" | "Size" | "Style" | "Price";
    value: string;
  }[] = [
    ...colors.map((c) => ({ type: "Color" as const, value: c })),
    ...sizes.map((s) => ({ type: "Size" as const, value: s })),
    ...tags.map((t) => ({ type: "Style" as const, value: t })),
    ...(minPrice != null
      ? [{ type: "Price" as const, value: `Min: ${priceLabel(minPrice)}` }]
      : []),
    ...(maxPrice != null
      ? [{ type: "Price" as const, value: `Max: ${priceLabel(maxPrice)}` }]
      : []),
  ];

  const removeChip = (chip: (typeof activeChips)[number]) => {
    if (chip.type === "Color")
      update({ colors: colors.filter((c) => c !== chip.value) });
    else if (chip.type === "Size")
      update({ sizes: sizes.filter((s) => s !== chip.value) });
    else if (chip.type === "Style")
      update({ tags: tags.filter((t) => t !== chip.value) });
    else if (chip.type === "Price") {
      if (chip.value.startsWith("Min:")) update({ minPrice: null });
      if (chip.value.startsWith("Max:")) update({ maxPrice: null });
    }
  };

  /**
   * `padded` is for the mobile sheet, which needs its own inset because
   * it sits flush against the viewport edge. On desktop the page
   * container already provides the inset, and padding here pushed the
   * "Filters" heading right of the nav's left edge.
   */
  const renderFiltersContent = ({
    padded = true,
  }: { padded?: boolean } = {}) => (
    <div className={`space-y-3 bg-background h-full ${padded ? "p-4" : ""}`}>
      <div className="flex items-center gap-2">
        <h2 className="text-xl font-semibold">
          <IoFilterSharp className="mr-2 inline-block align-middle" />
          <span className="align-middle">Filters</span>
        </h2>

        {activeCount > 0 && (
          <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
            {activeCount}
          </span>
        )}
      </div>

      {activeChips.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {activeChips.map((chip) => (
            <Button
              key={`${chip.type}-${chip.value}`}
              type="button"
              onClick={() => removeChip(chip)}
              variant="outline"
              size="sm"
              className="flex items-center gap-1 rounded-full border bg-gray-50 text-xs text-gray-800 hover:bg-gray-50"
            >
              <span>{chip.value}</span>
              <IoClose className="h-4 w-4 text-gray-400" />
            </Button>
          ))}
        </div>
      )}

      {activeCount > 0 && (
        <Button
          type="button"
          className="px-0 text-sm text-foreground underline"
          onClick={reset}
          variant="link"
        >
          Clear all
        </Button>
      )}

      <div className="h-px w-full bg-gray-100" />

      <Accordion
        type="multiple"
        defaultValue={[
          "price",
          allColors.length > 0 ? "colors" : "",
          allSizes.length > 0 ? "sizes" : "",
          allTags.length > 0 ? "style" : "",
        ].filter(Boolean)}
        className="w-full"
      >
        {/* Price */}
        <AccordionItem value="price">
          <AccordionTrigger className="text-lg font-semibold">
            Price
          </AccordionTrigger>
          <AccordionContent>
            <div className="space-y-4 pt-2">
              {/* Where shoppers look at prices, so where they change the
                  currency too. Hidden unless the store offers others. */}
              {currencyEnabled ? (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">
                    Currency
                  </span>
                  <DisplayCurrencySelector className="h-auto px-0 hover:bg-transparent hover:text-primary" />
                </div>
              ) : null}

              {/* Two overlaid range inputs rather than number boxes: the
                  range is the useful information, and dragging is faster
                  than typing two figures. The thumbs are clamped against
                  each other so min can never pass max. */}
              <div className="relative h-5">
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-1/2 h-0.75 -translate-y-1/2 rounded-full bg-muted"
                />
                <span
                  aria-hidden
                  className="absolute top-1/2 h-0.75 -translate-y-1/2 rounded-full bg-primary"
                  style={{
                    left: `${pctOf(effectiveMin)}%`,
                    right: `${100 - pctOf(effectiveMax)}%`,
                  }}
                />

                <input
                  type="range"
                  aria-label="Minimum price"
                  min={priceMin}
                  max={priceMax}
                  value={effectiveMin}
                  onChange={(e) => {
                    const next = Math.min(Number(e.target.value), effectiveMax);
                    update({ minPrice: next <= priceMin ? null : next });
                  }}
                  className="pointer-events-none absolute inset-0 h-5 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-background"
                />
                <input
                  type="range"
                  aria-label="Maximum price"
                  min={priceMin}
                  max={priceMax}
                  value={effectiveMax}
                  onChange={(e) => {
                    const next = Math.max(Number(e.target.value), effectiveMin);
                    update({ maxPrice: next >= priceMax ? null : next });
                  }}
                  className="pointer-events-none absolute inset-0 h-5 w-full appearance-none bg-transparent [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:cursor-pointer [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-primary [&::-webkit-slider-thumb]:bg-background"
                />
              </div>

              <p className="text-sm text-foreground">
                <span className="text-muted-foreground">Price: </span>
                {displayCurrency ? "≈ " : ""}
                {priceLabel(effectiveMin)} — {priceLabel(effectiveMax)}
              </p>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Colour */}
        {allColors.length > 0 && (
          <AccordionItem value="colors">
            <AccordionTrigger className="text-lg font-semibold">
              Colour
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col gap-2 pt-2">
                {allColors.map((color) => {
                  const selected = colors.includes(color);
                  const swatchColor = resolveColorSwatch(
                    color,
                    undefined,
                    hydrated,
                  );

                  return (
                    <button
                      key={color}
                      type="button"
                      onClick={() =>
                        update({ colors: toggleInArray(colors, color) })
                      }
                      className="flex items-center gap-3 text-left"
                    >
                      <span
                        className={`h-6 w-6 border ${
                          selected ? "border-black" : "border-gray-300"
                        }`}
                        style={{ backgroundColor: swatchColor }}
                      />
                      <span
                        className={`text-base ${
                          selected ? "font-medium text-black" : "text-gray-800"
                        }`}
                      >
                        {color}
                      </span>
                      {countOf("colors", color) !== undefined ? (
                        <span className="text-sm text-muted-foreground">
                          ({countOf("colors", color)})
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Size */}
        {allSizes.length > 0 && (
          <AccordionItem value="sizes">
            <AccordionTrigger className="text-lg font-semibold">
              Size
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex flex-col gap-2 pt-2">
                {allSizes.map((sizeValue) => {
                  const checked = sizes.includes(sizeValue);
                  return (
                    <label
                      key={sizeValue}
                      className="flex items-center gap-3 text-base text-gray-800"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(value) =>
                          update({
                            sizes:
                              value === true
                                ? [...sizes, sizeValue]
                                : sizes.filter((s) => s !== sizeValue),
                          })
                        }
                        className="h-5 w-5"
                      />
                      <span>{sizeValue}</span>
                      {countOf("sizes", sizeValue) !== undefined ? (
                        <span className="text-sm text-muted-foreground">
                          ({countOf("sizes", sizeValue)})
                        </span>
                      ) : null}
                    </label>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}

        {/* Style */}
        {allTags.length > 0 && (
          <AccordionItem value="style">
            <AccordionTrigger className="text-lg font-semibold">
              Product Categories
            </AccordionTrigger>
            <AccordionContent>
              <div className="flex max-h-48 flex-col gap-2 overflow-auto pr-1 pt-2">
                {allTags.map((tagValue) => {
                  const checked = tags.includes(tagValue);
                  return (
                    <label
                      key={tagValue}
                      className="flex items-center gap-3 text-base text-gray-800"
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={(value) =>
                          update({
                            tags:
                              value === true
                                ? [...tags, tagValue]
                                : tags.filter((t) => t !== tagValue),
                          })
                        }
                        className="h-5 w-5"
                      />
                      <span>{tagValue}</span>
                      {countOf("tags", tagValue) !== undefined ? (
                        <span className="text-sm text-muted-foreground">
                          ({countOf("tags", tagValue)})
                        </span>
                      ) : null}
                    </label>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>
    </div>
  );

  return (
    <>
      {/* Mobile */}
      <div className="md:hidden mb-4">
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="clean"
              className="w-full justify-center gap-2"
              type="button"
            >
              <IoFilterSharp className="h-4 w-4" />
              <span>Filters</span>
              {activeCount > 0 && (
                <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-700">
                  {activeCount}
                </span>
              )}
            </Button>
          </SheetTrigger>

          <SheetContent
            side="left"
            className="p-0 overflow-y-auto w-full no-scrollbar"
          >
            <SheetTitle className="sr-only">Shop Filters</SheetTitle>
            <div className="pb-20">{renderFiltersContent()}</div>

            <div className="fixed bottom-0 left-0 right-0 bg-background border-t p-4">
              <SheetTrigger asChild>
                <Button className="w-full text-center font-medium" size="lg">
                  Apply Filters
                </Button>
              </SheetTrigger>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop */}
      {/* No fixed width: the page's grid column sizes this. Previously the
          aside asked for w-64/w-72 (256/288px) inside a 260px column, so at
          lg it was clipped and the content sat in less room than it looked
          like it had. */}
      {/* Full height of the grid row, so the sticky panel inside has the
          whole product grid to travel alongside. Sized to its content it
          was exactly as tall as the panel, which left it nowhere to go. */}
      <aside className="hidden h-full md:block">
        <div className="sticky top-24 h-[calc(100vh-6rem)] overflow-y-auto no-scrollbar">
          {renderFiltersContent({ padded: false })}
        </div>
      </aside>
    </>
  );
}
