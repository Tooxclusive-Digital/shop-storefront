/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Dialog, DialogContent } from "@/shared/ui/dialog";
import { DialogTitle } from "@radix-ui/react-dialog";
import type { QuickViewDialogProps } from "@/features/Products/types/products";
import { useAppSelector } from "@/store/hooks";
import { Skeleton } from "@/shared/ui/skeleton";
// Variant selection / pricing / add-to-cart is real cart-critical logic
// shared across all themes, not a UI skin — venam reuses it as-is
// (same reasoning as CartDrawer) and owns only the modal's outer shell.
import { ProductGallery } from "@/themes/modave/product/ProductGallery/product-gallery";
import ProductDetails from "@/themes/modave/product/ProductDetails/product-details";

export function QuickViewDialog({
  open,
  product,
  onOpenChange,
}: QuickViewDialogProps) {
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const { quickViewEnabled } = useAppSelector((s) => s.runtimeConfig.features);
  const { product: productConfig } = useAppSelector((s) => s.runtimeConfig.ui);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSelectedColor(null);
  }, [product]);

  const hasFullVariations = useMemo(() => {
    if (!product) return false;
    const variations = (product as any).variations;
    return (
      Array.isArray(variations) &&
      variations.length > 0 &&
      typeof variations[0] === "object" &&
      "regular_price" in variations[0]
    );
  }, [product]);

  const {
    data: fetchedProduct,
    isLoading,
    isFetching,
  } = useQuery({
    queryKey: ["quick-view-product", product?.slug],
    queryFn: async () => {
      const res = await fetch(`/api/products/${product?.slug}`);
      if (!res.ok) throw new Error("Failed to fetch product");
      return res.json();
    },
    enabled: open && !!product && !hasFullVariations,
    staleTime: 1000 * 60 * 5,
  });

  if (!product) return null;
  if (!quickViewEnabled) return null;

  const productToUse = fetchedProduct ?? product;
  const loading = (isLoading || isFetching) && !hasFullVariations;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        // max-w-none on both breakpoints, matching modave: the shared
        // DialogContent base sets sm:max-w-lg, and max-w-5xl was still
        // capping this at 64rem — noticeably narrower than modave's
        // dialog on any wide screen.
        className="
          p-0 gap-0
          w-[90%] h-[95%] overflow-auto
          max-w-none sm:max-w-none
          rounded-xs
        "
      >
        <DialogTitle>
          <span className="sr-only">Quick view for {productToUse.name}</span>
        </DialogTitle>

        <div className="grid md:grid-cols-[1.4fr_1fr] gap-0 h-full">
          <ProductGallery
            product={productToUse}
            selectedColor={selectedColor}
          />
          <ProductDetails
            config={productConfig}
            product={productToUse}
            selectedColor={selectedColor}
            setSelectedColor={setSelectedColor}
            isModal
            onAddedToCart={() => onOpenChange(false)}
            optionsAs="dropdown"
          />
        </div>

        {loading && (
          <Skeleton className="absolute inset-0 h-full w-full bg-white/70" />
        )}
      </DialogContent>
    </Dialog>
  );
}
