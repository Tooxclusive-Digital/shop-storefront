"use client";

import { useState } from "react";
import { X } from "lucide-react";
import type { ProductPageExtrasV1 } from "@/config/types/pages/Product/product-page.types";
import type { Product } from "@/features/Products/types/products";
import { specGroupsWithDiagram } from "@/features/Products/ui/ProductInfo/dimensions-diagram";
import { ProductSpecBlocks } from "@/features/Products/ui/ProductInfo/product-spec-blocks";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/shared/ui/sheet";
import { iconButton, textLink } from "../lib/styles";
import { useReturnFocus } from "../lib/use-return-focus";

/**
 * "Size guide" beside the sizes: the product's own measurements where it
 * has them, then the shop's guide. No link when there is neither.
 */
export function SizeGuide({
  product,
  guide,
  linkClassName = textLink,
  titleClassName = "font-heading text-[28px] font-normal",
}: {
  product: Product;
  guide?: ProductPageExtrasV1["sizeGuide"];
  linkClassName?: string;
  titleClassName?: string;
}) {
  const focus = useReturnFocus();
  const [open, setOpen] = useState(false);
  const measures = specGroupsWithDiagram(
    product.specs,
    product.dimensions_image,
  ).filter((g) => g.group === "dimensions");
  const image = guide?.image?.src?.trim();
  const paragraphs = (guide?.text ?? "")
    .split(/\n+/)
    .map((t) => t.trim())
    .filter(Boolean);
  if (!measures.length && !image && !paragraphs.length) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className={`${linkClassName} -my-2 cursor-pointer py-2`}
      >
        Size guide
      </button>
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetContent
          {...focus}
          hideClose
          aria-describedby={undefined}
          className="w-full max-w-none gap-0 border-0 bg-background text-[16px] text-foreground sm:max-w-[560px] lg:text-[17px]"
        >
          <div className="flex items-center justify-between py-3 pr-2 pl-4 lg:pl-6">
            <SheetTitle className={`leading-tight ${titleClassName}`}>
              Size guide
            </SheetTitle>
            <SheetClose className={iconButton} aria-label="Close">
              <X className="size-6" strokeWidth={1.5} />
            </SheetClose>
          </div>
          <div className="min-h-0 flex-1 space-y-6 overflow-y-auto px-4 pb-8 lg:px-6">
            <ProductSpecBlocks
              specs={measures}
              dimensionsImage={product.dimensions_image}
              showHeadings={false}
            />
            {paragraphs.map((t) => (
              <p key={t}>{t}</p>
            ))}
            {image ? (
              // Any shape and any host: shown whole, at its own proportions.
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={guide?.image?.alt || "Size guide"}
                className="h-auto w-full"
              />
            ) : null}
          </div>
        </SheetContent>
      </Sheet>
    </>
  );
}
