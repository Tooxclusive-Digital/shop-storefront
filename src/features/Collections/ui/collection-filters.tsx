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
import { resolveColorSwatch } from "@/shared/constants/product-colors";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { IoFilterSharp, IoClose } from "react-icons/io5";
import {
  CollectionFilterMeta,
  CollectionFiltersState,
} from "../actions/filters";
import { useAppSelector } from "@/store/hooks";
import { currencySign } from "@/shared/utils/format-money";
import { useDisplayCurrency } from "@/features/display-currency/hooks/use-display-currency";
import { DisplayCurrencySelector } from "@/features/display-currency/ui/display-currency-selector";

interface CollectionFiltersProps {
  meta: CollectionFilterMeta;
  filters: CollectionFiltersState;
  onChange: (next: CollectionFiltersState) => void;
}

export function CollectionFiltersSidebar({
  meta,
  filters,
  onChange,
}: CollectionFiltersProps) {
  const { allColors, allSizes, allTags } = meta;
  const { colors, sizes, tags, availability, minPrice, maxPrice } = filters;
  // Price boxes take the store's own amounts (what the products are
  // filtered on), so they carry the store's sign, not a hardcoded naira.
  const storeCurrency = useAppSelector((s) => s.runtimeConfig.currency.code);
  const sign = currencySign(storeCurrency);
  const { enabled: currencyEnabled, active: displayCurrency } =
    useDisplayCurrency();
  // Gates resolveColorSwatch's CSS-keyword fallback — false during SSR
  // and the first client render, so the swatch color matches on both
  // and React doesn't hit a hydration mismatch on the inline style.
  const hydrated = useHydrated();

  const update = (patch: Partial<CollectionFiltersState>) => {
    onChange({ ...filters, ...patch });
  };

  const toggleInArray = (list: string[], value: string): string[] =>
    list.includes(value) ? list.filter((v) => v !== value) : [...list, value];

  const reset = () => {
    update({
      colors: [],
      sizes: [],
      tags: [],
      availability: [],
      minPrice: "",
      maxPrice: "",
    });
  };

  const toggleAvailability = (
    value: "in_stock" | "out_of_stock"
  ): ("in_stock" | "out_of_stock")[] =>
    availability.includes(value)
      ? availability.filter((v) => v !== value)
      : [...availability, value];

  const activeCount =
    colors.length +
    sizes.length +
    tags.length +
    availability.length +
    (minPrice || maxPrice ? 1 : 0);

  const activeChips: {
    type: "Color" | "Size" | "Style" | "Availability" | "Price";
    value: string;
  }[] = [
    ...colors.map((c) => ({ type: "Color" as const, value: c })),
    ...sizes.map((s) => ({ type: "Size" as const, value: s })),
    ...tags.map((t) => ({ type: "Style" as const, value: t })),
    ...availability.map((a) => ({
      type: "Availability" as const,
      value: a === "in_stock" ? "In stock" : "Out of stock",
    })),
    ...(minPrice || maxPrice
      ? [
          {
            type: "Price" as const,
            value: `${sign}${minPrice || "0"} – ${sign}${maxPrice || "Max"}`,
          },
        ]
      : []),
  ];

  const removeChip = (chip: {
    type: "Color" | "Size" | "Style" | "Availability" | "Price";
    value: string;
  }) => {
    if (chip.type === "Color") {
      update({ colors: colors.filter((c) => c !== chip.value) });
    } else if (chip.type === "Size") {
      update({ sizes: sizes.filter((s) => s !== chip.value) });
    } else if (chip.type === "Style") {
      update({ tags: tags.filter((t) => t !== chip.value) });
    } else if (chip.type === "Availability") {
      const value = chip.value === "In stock" ? "in_stock" : "out_of_stock";
      update({ availability: availability.filter((a) => a !== value) });
    } else {
      update({ minPrice: "", maxPrice: "" });
    }
  };

  // Reuse the same content for mobile Sheet & desktop sidebar
  const renderFiltersContent = () => (
    <div className="space-y-3 bg-white p-4">
      {/* Header + count */}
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

      {/* Active filter chips */}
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

      {/* Accordion sections */}
      <Accordion
        type="multiple"
        defaultValue={[
          "availability",
          "price",
          allColors.length > 0 ? "colors" : "",
          allSizes.length > 0 ? "sizes" : "",
          allTags.length > 0 ? "style" : "",
        ].filter(Boolean)}
        className="w-full"
      >
        {/* Availability */}
        <AccordionItem value="availability">
          <AccordionTrigger className="text-lg font-semibold">
            Availability
          </AccordionTrigger>
          <AccordionContent>
            <div className="flex flex-col gap-2 pt-2">
              <label className="flex items-center gap-3 text-base text-gray-800">
                <Checkbox
                  checked={availability.includes("in_stock")}
                  onCheckedChange={() =>
                    update({ availability: toggleAvailability("in_stock") })
                  }
                  className="h-5 w-5"
                />
                <span>In stock</span>
              </label>
              <label className="flex items-center gap-3 text-base text-gray-800">
                <Checkbox
                  checked={availability.includes("out_of_stock")}
                  onCheckedChange={() =>
                    update({
                      availability: toggleAvailability("out_of_stock"),
                    })
                  }
                  className="h-5 w-5"
                />
                <span>Out of stock</span>
              </label>
            </div>
          </AccordionContent>
        </AccordionItem>

        {/* Price */}
        <AccordionItem value="price">
          <AccordionTrigger className="text-lg font-semibold">
            Price
          </AccordionTrigger>
          <AccordionContent>
            {/* Where shoppers look at prices, so where they change the
                currency too. Hidden unless the store offers others. */}
            {currencyEnabled ? (
              <div className="flex items-center justify-between pt-2">
                <span className="text-sm text-muted-foreground">Currency</span>
                <DisplayCurrencySelector className="h-auto px-0 hover:bg-transparent hover:text-primary" />
              </div>
            ) : null}
            <div className="flex items-center gap-2 pt-2">
              <div className="flex flex-1 items-center gap-1 border border-gray-300 px-2 py-1.5">
                <span className="text-sm text-gray-500">{sign}</span>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="0"
                  value={minPrice}
                  onChange={(e) => update({ minPrice: e.target.value })}
                  className="w-full text-sm text-gray-800 outline-none"
                />
              </div>
              <span className="text-gray-400">–</span>
              <div className="flex flex-1 items-center gap-1 border border-gray-300 px-2 py-1.5">
                <span className="text-sm text-gray-500">{sign}</span>
                <input
                  type="number"
                  min={0}
                  inputMode="numeric"
                  placeholder="Max"
                  value={maxPrice}
                  onChange={(e) => update({ maxPrice: e.target.value })}
                  className="w-full text-sm text-gray-800 outline-none"
                />
              </div>
            </div>
            {displayCurrency ? (
              <p className="pt-2 text-xs text-muted-foreground">
                Price filter is in {storeCurrency}, the store&apos;s currency.
              </p>
            ) : null}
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
              Style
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
                    </label>
                  );
                })}
              </div>
            </AccordionContent>
          </AccordionItem>
        )}
      </Accordion>

      {allColors.length === 0 &&
        allSizes.length === 0 &&
        allTags.length === 0 && (
          <p className="text-xs text-muted-foreground">
            No filters available for this collection.
          </p>
        )}
    </div>
  );

  return (
    <>
      {/* Mobile: Filters button + Sheet */}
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
            <SheetTitle className="sr-only">Collection Filters</SheetTitle>
            <div className="pb-20">{renderFiltersContent()}</div>
            <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4">
              <SheetTrigger asChild>
                <Button className="w-full text-center font-medium" size="lg">
                  Apply Filters
                </Button>
              </SheetTrigger>
            </div>
          </SheetContent>
        </Sheet>
      </div>

      {/* Desktop: static sidebar */}
      <aside className="hidden md:block md:w-64 lg:w-72">
        {renderFiltersContent()}
      </aside>
    </>
  );
}
