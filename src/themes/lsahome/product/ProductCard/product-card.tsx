/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { Eye } from "lucide-react";
import { useAppDispatch } from "@/store/hooks";
import { addRecentlyViewed } from "@/store/recentlyViewedSlice";
import { usePriceDisplay } from "@/shared/hooks/use-price-display";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { QuickViewDialog } from "../ProductQuickView/quick-view-modal";

export interface ProductCardProps {
  id: number | string;
  name: string;
  slug?: string;
  permalink?: string;
  imageSrc?: string | null;
  priceHtml?: string | null;
  averageRating?: number;
  ratingCount?: number;
  tagLabel?: string;
  quickViewProduct?: any;
  regularPrice?: string;
  salePrice?: string;
  onSale?: boolean;
  inStock?: boolean;
  size?: "compact" | "default" | "large";
  /** e.g. "Best Seller", "New" — shown left, "Sale"/"Sold out" (derived
   * from onSale/inStock) take priority and show on the right when both
   * would otherwise land on the same side. */
  badgeLabel?: string;
  categorySlug?: string;
  /** Overrides the image tile's aspect ratio — default "aspect-[4/5]".
   * Used to match a rail's images to another section's tiles, e.g.
   * "aspect-[16/9]" to match Shop by Room. */
  imageAspectClassName?: string;
}

/**
 * lsahome's own product tile — no visual inheritance from modave's
 * ProductCard. Reuses only the theme-agnostic feature-layer bits (price
 * formatting/visibility hooks, recently-viewed tracking, QuickViewDialog)
 * since those carry real business logic, not UI.
 */
export function ProductCard({
  id,
  name,
  slug,
  imageSrc,
  priceHtml,
  averageRating = 0,
  ratingCount = 0,
  quickViewProduct,
  regularPrice,
  salePrice,
  onSale,
  inStock,
  badgeLabel,
  imageAspectClassName = "aspect-[4/5]",
}: ProductCardProps) {
  const href = slug ? `/products/${slug}` : "#";
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const dispatch = useAppDispatch();
  const formatPrice = usePriceDisplay();
  const { canSee, rule, isLoggedIn, priceRange } = useCanSeePrice();
  const hasQuickView = Boolean(quickViewProduct);

  const priceHtmlFormatted = formatPrice(priceHtml);
  const regularFormatted = formatPrice(regularPrice);
  const saleFormatted = formatPrice(salePrice);
  const pricePrefix = priceRange ? "From " : "";

  const handleMarkRecentlyViewed = useCallback(() => {
    dispatch(
      addRecentlyViewed({
        id,
        slug,
        name,
        regularPrice: regularPrice ?? null,
        salePrice: salePrice ?? null,
        onSale: onSale ?? false,
        image: imageSrc ?? null,
        priceHtml: priceHtml ?? null,
        averageRating,
        ratingCount,
      }),
    );
  }, [
    dispatch,
    id,
    slug,
    name,
    regularPrice,
    salePrice,
    onSale,
    imageSrc,
    priceHtml,
    averageRating,
    ratingCount,
  ]);

  return (
    <>
      <article className="group flex flex-col w-full">
        <div className={`relative w-full ${imageAspectClassName} overflow-hidden bg-muted`}>
          {inStock === false ? (
            <span className="absolute left-3 top-3 z-10 rounded-xs bg-foreground/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-background">
              Sold out
            </span>
          ) : onSale ? (
            <span className="absolute left-3 top-3 z-10 rounded-xs bg-destructive px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
              Sale
            </span>
          ) : badgeLabel ? (
            <span className="absolute left-3 top-3 z-10 rounded-xs bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">
              {badgeLabel}
            </span>
          ) : null}

          <Link
            href={href}
            onClick={handleMarkRecentlyViewed}
            className="relative block h-full w-full"
          >
            <Image
              src={
                imageSrc ??
                "https://centa-hr.s3.amazonaws.com/019bbc22-ee74-7bfa-a6af-0a801a3d2e24/no-image.jpeg"
              }
              alt={name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
            />
          </Link>

          {hasQuickView && (
            <button
              type="button"
              onClick={() => setQuickViewOpen(true)}
              className="pointer-events-auto absolute bottom-3 right-3 z-10 flex h-9 w-9 items-center justify-center bg-background/90 text-foreground opacity-0 shadow transition-opacity group-hover:opacity-100"
              aria-label="Quick view"
            >
              <Eye className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-col gap-1">
          <Link href={href} onClick={handleMarkRecentlyViewed}>
            <h3 className="text-sm font-medium text-foreground line-clamp-2">
              {name}
            </h3>
          </Link>

          {canSee ? (
            priceHtmlFormatted ? (
              <p className="text-sm font-semibold text-foreground">
                {pricePrefix}
                {priceHtmlFormatted}
              </p>
            ) : saleFormatted && regularFormatted ? (
              <div className="flex items-center gap-2 text-sm">
                <span className="text-muted-foreground line-through">
                  {regularFormatted}
                </span>
                <span className="font-semibold text-primary">
                  {pricePrefix}
                  {saleFormatted}
                </span>
              </div>
            ) : regularFormatted ? (
              <p className="text-sm font-semibold text-foreground">
                {pricePrefix}
                {regularFormatted}
              </p>
            ) : (
              <p className="text-sm font-semibold text-foreground">
                Price unavailable
              </p>
            )
          ) : rule === "loggedInOnly" && !isLoggedIn ? (
            <p className="text-xs text-muted-foreground">
              <Link href="/login" className="underline font-medium">
                Login
              </Link>{" "}
              to see pricing.
            </p>
          ) : (
            <p className="text-xs text-muted-foreground">
              Pricing provided via quote.
            </p>
          )}
        </div>
      </article>

      {hasQuickView && (
        <QuickViewDialog
          open={quickViewOpen}
          product={quickViewProduct}
          onOpenChange={setQuickViewOpen}
        />
      )}
    </>
  );
}
