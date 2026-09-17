"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { RichText } from "@/shared/ui/rich-text";
import type { Product } from "@/features/Products/types/products";
import { buildProductSections } from "@/features/Products/config/build-product-sections";

interface ProductAccordionProps {
  product: Product;
  /**
   * Rendered inside the buy-box column rather than its own full-width
   * band, so it drops the centring container that would otherwise
   * fight the column's width.
   */
  inline?: boolean;
}

/** lsahome's own accordion for Description/Care/Returns/etc — content is
 * fully data-driven via buildProductSections (shared, category-aware
 * logic), but the accordion UI itself is new, matching the demo's
 * +/- toggle pattern rather than the shared Accordion primitives used
 * elsewhere in the app. */
export function ProductAccordion({
  product,
  inline = false,
}: ProductAccordionProps) {
  const sections = buildProductSections(product);

  // Specs are not here: they render as a tabbed Specifications section
  // further down the page, where a size table has the width it needs.
  // Listing them in both places meant two "Dimensions" on one page.
  const rows = sections.map((s) => ({
    type: "prose" as const,
    key: s.key,
    title: s.title,
  }));

  // All closed until asked. Opening the first row by default meant the
  // buy box was pushed down by content nobody had requested, and it
  // implied that row mattered more than the rest.
  const [openKey, setOpenKey] = useState<string | null>(null);

  if (rows.length === 0) return null;

  return (
    // w-[95%] matches the rest of the PDP's containers — max-w alone left
    // the accordion flush against the viewport edge on narrow screens,
    // since the section wrapping it has vertical padding only. Inline it
    // already sits inside a padded column, so it fills that instead.
    <div className={inline ? "w-full" : "mx-auto w-[95%] max-w-3xl"}>
      {rows.map((row) => {
        const section =
          row.type === "prose"
            ? sections.find((s) => s.key === row.key)
            : undefined;
        const value = section?.getValue(product) ?? "";
        const isOpen = openKey === row.key;

        return (
          <div key={row.key} className="border-b border-border">
            <button
              type="button"
              onClick={() => setOpenKey(isOpen ? null : row.key)}
              className="flex w-full cursor-pointer items-center justify-between py-4 text-left"
            >
              <span className="font-heading text-sm font-semibold text-foreground md:text-base">
                {row.title}
              </span>
              {isOpen ? (
                <Minus className="h-4 w-4 shrink-0 text-muted-foreground transition-transform" />
              ) : (
                <Plus className="h-4 w-4 shrink-0 text-muted-foreground transition-transform" />
              )}
            </button>

            <div
              className={`overflow-hidden transition-all duration-300 ${
                isOpen ? "max-h-200 pb-5" : "max-h-0"
              }`}
            >
              {section?.kind === "html" ? (
                // font-medium on the paragraphs only: Plus Jakarta
                // Sans reads thin at body size, and lsahome's long
                // green-on-white passages need the extra weight to
                // hold. Applied here rather than in RichText, which
                // every theme shares.
                <RichText
                  html={value}
                  size="sm"
                  className="prose-p:font-medium prose-p:md:text-sm prose-li:font-medium prose-li:md:text-sm"
                />
              ) : (
                <p className="whitespace-pre-line text-sm font-medium leading-relaxed text-muted-foreground">
                  {value}
                </p>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
