"use client";

import { useState } from "react";
import { Plus, Minus } from "lucide-react";
import type { Product } from "@/features/Products/types/products";
import { buildProductSections } from "@/features/Products/config/build-product-sections";

interface ProductAccordionProps {
  product: Product;
}

/** lsahome's own accordion for Description/Care/Returns/etc — content is
 * fully data-driven via buildProductSections (shared, category-aware
 * logic), but the accordion UI itself is new, matching the demo's
 * +/- toggle pattern rather than the shared Accordion primitives used
 * elsewhere in the app. */
export function ProductAccordion({ product }: ProductAccordionProps) {
  const sections = buildProductSections(product);
  const [openKey, setOpenKey] = useState<string | null>(
    sections[0]?.key ?? null,
  );

  if (sections.length === 0) return null;

  return (
    // w-[95%] matches the rest of the PDP's containers — max-w alone left
    // the accordion flush against the viewport edge on narrow screens,
    // since the section wrapping it has vertical padding only.
    <div className="mx-auto w-[95%] max-w-3xl">
      {sections.map((section) => {
        const value = section.getValue(product) ?? "";
        const isOpen = openKey === section.key;

        return (
          <div key={section.key} className="border-b border-border">
            <button
              type="button"
              onClick={() => setOpenKey(isOpen ? null : section.key)}
              className="flex w-full items-center justify-between py-5 text-left"
            >
              <span className="font-heading text-lg font-semibold text-foreground md:text-xl">
                {section.title}
              </span>
              {isOpen ? (
                <Minus className="h-5 w-5 shrink-0 text-muted-foreground transition-transform" />
              ) : (
                <Plus className="h-5 w-5 shrink-0 text-muted-foreground transition-transform" />
              )}
            </button>

            <div
              className={`overflow-hidden transition-all duration-300 ${
                isOpen ? "max-h-200 pb-6" : "max-h-0"
              }`}
            >
              {section.kind === "html" ? (
                <div
                  className="prose prose-sm max-w-none text-sm leading-relaxed text-muted-foreground md:text-base"
                  dangerouslySetInnerHTML={{ __html: value }}
                />
              ) : (
                <p className="whitespace-pre-line text-sm leading-relaxed text-muted-foreground md:text-base">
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
