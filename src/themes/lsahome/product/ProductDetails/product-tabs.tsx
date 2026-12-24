"use client";

import { useMemo } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/shared/ui/tabs";
import { RichText } from "@/shared/ui/rich-text";
import type { Product } from "@/features/Products/types/products";
import { buildProductSections } from "@/features/Products/config/build-product-sections";
import { getMetaValue } from "@/features/Products/config/product-sections";
import {
  ProductSpecBlocks,
  groupTitle,
} from "@/features/Products/ui/ProductInfo/product-spec-blocks";
import { specGroupsWithDiagram } from "@/features/Products/ui/ProductInfo/dimensions-diagram";
import { cn } from "@/lib/utils";
import { factsOf, isRich, linesOf } from "../facts/lines";

const TITLES: Record<string, string> = {
  "why-love": "Why you’ll love it",
  "feel-look": "How it feels and looks",
};

const row = "border-b border-border/70 py-3.25 last:border-b-0";

/** A paragraph a sentence to a line; text already in lines as it is. */
export const pointsOf = (text: string) => {
  const lines = linesOf(text);
  return lines.length === 1
    ? lines[0].split(/(?<=[.!?])\s+(?=["“]?[A-Z])/)
    : lines;
};

/**
 * What the shop wrote about a product, one part at a time: why you'll
 * love it, how it feels, and the plain facts. A part nobody wrote has no
 * tab, and a product with none has no tabs at all.
 */
export function ProductTabs({
  product,
  hideSpecs = false,
  className,
}: {
  product: Product;
  /** For a product whose page has a specifications section of its own. */
  hideSpecs?: boolean;
  className?: string;
}) {
  const parts = useMemo(() => {
    const groups = hideSpecs
      ? []
      : specGroupsWithDiagram(product.specs, product.dimensions_image);
    const sections = buildProductSections(product).filter(
      // Without words of its own this one repeats the description, which
      // the panel already shows in full.
      (s) =>
        s.key !== "why-love" ||
        !!getMetaValue(product, "why_you_will_love_it")?.trim(),
    );
    const out = sections.map((s) => ({
      key: s.key as string,
      title: TITLES[s.key] ?? s.title,
      html: s.getValue(product) ?? "",
      groups: s.key === "details" ? groups : [],
    }));
    if (groups.length && !out.some((p) => p.key === "details")) {
      out.push({ key: "details", title: "Details", html: "", groups });
    }
    return out;
  }, [product, hideSpecs]);

  if (!parts.length) return null;

  return (
    <Tabs defaultValue={parts[0].key} className={cn("gap-0", className)}>
      <TabsList className="no-scrollbar justify-between gap-3 overflow-x-auto border-b border-border sm:justify-start sm:gap-[clamp(16px,2vw,30px)]">
        {parts.map((part) => (
          <TabsTrigger
            key={part.key}
            value={part.key}
            className="-mb-px min-h-12.5 border-b-[2.5px] border-transparent text-[clamp(12.8px,3.55vw,15.5px)] font-semibold whitespace-nowrap text-muted-foreground data-[state=active]:border-foreground data-[state=active]:font-semibold data-[state=active]:text-foreground data-[state=active]:no-underline"
          >
            {part.title}
          </TabsTrigger>
        ))}
      </TabsList>
      {parts.map((part) => (
        <TabsContent
          key={part.key}
          value={part.key}
          // Kept in the page while hidden, so it can be found in it.
          forceMount
          className="pt-1 data-[state=inactive]:hidden"
        >
          {isRich(part.html) ? (
            <RichText html={part.html} size="sm" className="pt-3" />
          ) : part.key === "details" ? (
            <ul>
              {factsOf(product).map((fact, i) => (
                <li key={i} className={cn(row, "flex gap-4.5")}>
                  {fact.label ? (
                    <span className="w-23 shrink-0 text-muted-foreground md:w-27">
                      {fact.label}
                    </span>
                  ) : null}
                  <span className="min-w-0">{fact.text}</span>
                </li>
              ))}
            </ul>
          ) : (
            <ul>
              {pointsOf(part.html).map((point, i) => (
                <li key={i} className={row}>
                  {point}
                </li>
              ))}
            </ul>
          )}
          {part.groups.map((group) => (
            <div key={group.group ?? "other"} className="mt-5">
              <p className="mb-1 font-semibold">{groupTitle(group.group)}</p>
              <ProductSpecBlocks
                specs={[group]}
                dimensionsImage={product.dimensions_image}
                showHeadings={false}
              />
            </div>
          ))}
        </TabsContent>
      ))}
    </Tabs>
  );
}
