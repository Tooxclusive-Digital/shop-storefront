"use client";

import { ChevronDown } from "lucide-react";
import { buildProductSections } from "@/features/Products/config/build-product-sections";
import type { Product } from "@/features/Products/types/products";
import { specGroupsWithDiagram } from "@/features/Products/ui/ProductInfo/dimensions-diagram";
import {
  groupTitle,
  ProductSpecBlocks,
} from "@/features/Products/ui/ProductInfo/product-spec-blocks";

/** The words of some HTML, for deciding where a description fits. */
export const wordsOf = (html?: string | null) =>
  (html ?? "")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

export const richText =
  "[&_a]:underline [&_a]:underline-offset-4 [&_li]:mt-1 [&_ol]:list-decimal [&_ol]:pl-5 [&_p+p]:mt-3 [&_strong]:font-medium [&_ul]:list-disc [&_ul]:pl-5";

function Fold({
  title,
  open,
  children,
}: {
  title: string;
  open?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details open={open} className="group border-b border-border">
      <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 text-[18px] font-medium focus-visible:outline-2 focus-visible:outline-foreground lg:text-[19px] [&::-webkit-details-marker]:hidden">
        <h2>{title}</h2>
        <ChevronDown
          className="size-5 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
          strokeWidth={1.5}
          aria-hidden
        />
      </summary>
      <div className="pb-5 text-[16px] leading-[1.6] lg:text-[17px]">
        {children}
      </div>
    </details>
  );
}

/** Everything written about the product, folded, the first one open. */
export function Folds({
  product,
  description,
  shown,
}: {
  product: Product;
  /** What the top of the page already says, so it isn't said twice. */
  shown?: string;
  /** The description in full, when only its start is shown at the top. */
  description?: string | null;
}) {
  const parts: { title: string; body: React.ReactNode }[] = [];
  if (description)
    parts.push({
      title: "Description",
      body: (
        <div
          className={richText}
          dangerouslySetInnerHTML={{ __html: description }}
        />
      ),
    });
  const said = [shown, description].map(wordsOf).filter(Boolean);
  for (const section of buildProductSections(product)) {
    if (said.includes(wordsOf(section.getValue(product)))) continue;
    parts.push({
      title: section.title,
      body: (
        <div
          className={richText}
          dangerouslySetInnerHTML={{ __html: section.getValue(product) ?? "" }}
        />
      ),
    });
  }
  for (const group of specGroupsWithDiagram(
    product.specs,
    product.dimensions_image,
  ))
    parts.push({
      title: groupTitle(group.group),
      body: (
        <ProductSpecBlocks
          specs={[group]}
          dimensionsImage={product.dimensions_image}
          showHeadings={false}
        />
      ),
    });
  if (!parts.length) return null;

  return (
    <div>
      {parts.map((p, i) => (
        <Fold key={`${p.title}-${i}`} title={p.title} open={i === 0}>
          {p.body}
        </Fold>
      ))}
    </div>
  );
}
