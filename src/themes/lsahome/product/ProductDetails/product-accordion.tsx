"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import { RichText } from "@/shared/ui/rich-text";
import type { Product } from "@/features/Products/types/products";
import { buildProductSections } from "@/features/Products/config/build-product-sections";
import { groupTitle } from "@/features/Products/ui/ProductInfo/product-spec-blocks";
import { ProductSpecBlocks } from "@/features/Products/ui/ProductInfo/product-spec-blocks";
import { specGroupsWithDiagram } from "@/features/Products/ui/ProductInfo/dimensions-diagram";

interface ProductAccordionProps {
  product: Product;
  /**
   * Rendered inside the buy-box column rather than its own full-width
   * band, so it drops the centring container that would otherwise
   * fight the column's width.
   */
  inline?: boolean;
  /**
   * On for the couple of products (currently the two mattresses) that
   * have their own hand-authored, full-width Specifications section
   * elsewhere on the page (see ProductSections / product-page-client's
   * pages.product.bySlug config) — showing the same spec groups again
   * here would just duplicate that section. Every other product has no
   * such section, so its specs would otherwise never surface anywhere;
   * this accordion is where they land instead.
   */
  hideSpecs?: boolean;
}

/** lsahome's own accordion for Description/Care/Returns/etc — content is
 * fully data-driven via buildProductSections (shared, category-aware
 * logic), but the accordion UI itself is new, matching the demo's
 * +/- toggle pattern rather than the shared Accordion primitives used
 * elsewhere in the app. */
export function ProductAccordion({
  product,
  inline = false,
  hideSpecs = false,
}: ProductAccordionProps) {
  const sections = buildProductSections(product);

  const proseRows = sections.map((s) => ({
    type: "prose" as const,
    key: s.key,
    title: s.title,
  }));

  // One row per spec group — "Dimensions", "Construction", etc. — so
  // Size sits on its own row and layer/construction detail sits under
  // another, matching how the dedicated tabbed section on the two
  // mattresses already separates them. Skipped entirely for those two:
  // hideSpecs is on there, since they show this same data in that
  // full-width section instead.
  // A diagram with no dimension rows yet still gets its Dimensions row.
  const specGroups = hideSpecs
    ? []
    : specGroupsWithDiagram(product.specs, product.dimensions_image);
  const specRows = specGroups.map((g) => ({
    type: "spec" as const,
    key: `spec-${g.group ?? "ungrouped"}`,
    title: groupTitle(g.group),
    group: g,
  }));

  // Specs after the prose rows: Why You'll Love It / How It Feels &
  // Looks / Details read like the product's pitch, and a shopper who
  // wants the numbers goes looking for them after that, not before.
  const rows = [...proseRows, ...specRows];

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
              <span className="font-sans text-xs font-semibold text-foreground md:text-sm">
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
              {row.type === "spec" ? (
                // showHeadings off: this row's own trigger already
                // carries the group's name ("Dimensions", "Construction"),
                // so a second heading inside would just repeat it.
                <ProductSpecBlocks
                  specs={[row.group]}
                  dimensionsImage={product.dimensions_image}
                  showHeadings={false}
                />
              ) : section?.kind === "html" ? (
                <RichText
                  html={value}
                  size="sm"
                  className="prose-p:font-normal prose-p:text-sm prose-p:md:text-base prose-li:font-normal prose-li:text-sm prose-li:md:text-base"
                />
              ) : (
                <p className="whitespace-pre-line text-sm font-normal leading-relaxed text-muted-foreground md:text-base">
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
