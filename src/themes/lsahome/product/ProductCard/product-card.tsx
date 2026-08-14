/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { Eye } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addRecentlyViewed } from "@/store/recentlyViewedSlice";
import { usePriceDisplay } from "@/shared/hooks/use-price-display";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { colorSwatchMap } from "@/shared/constants/product-colors";
import { QuickViewDialog } from "../ProductQuickView/quick-view-modal";

const WishlistButton = dynamic(
  () =>
    import("@/features/Products/ui/ProductInfo/wishlist-button").then(
      (m) => m.WishlistButton,
    ),
  { ssr: false },
);

/** One selectable color, paired with the variant image to show when
 * it's active (falls back to the card's base image if that variant
 * has none). Derived from quickViewProduct.variations — no extra
 * fetch, the full product is already passed in for QuickView. */
function getColorOptions(
  product: any,
): { name: string; imageSrc?: string | null }[] {
  const variations: any[] = Array.isArray(product?.variations)
    ? product.variations
    : [];
  if (variations.length === 0) return [];

  const byColor = new Map<string, string | null | undefined>();
  for (const v of variations) {
    const colorAttr = (v.attributes ?? []).find((a: any) =>
      a.name?.toLowerCase?.().includes("color"),
    );
    const color = colorAttr?.option;
    if (!color || byColor.has(color)) continue;
    byColor.set(color, v.image?.src);
  }

  return Array.from(byColor.entries()).map(([name, imageSrc]) => ({
    name,
    imageSrc,
  }));
}

export interface ProductCardProps {
  id: number | string;
  name: string;
  slug?: string;
  permalink?: string;
  imageSrc?: string | null;
  /** Second gallery image — shown as a crossfade on hover, e.g. an
   * alternate angle. Omit to keep the single-image behavior. */
  hoverImageSrc?: string | null;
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
  /** Category/subcategory display name shown as a small eyebrow label
   * above the product name, e.g. "Mattresses" — matches the demo's
   * ProductCard pattern. */
  categoryLabel?: string;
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
  hoverImageSrc,
  priceHtml,
  averageRating = 0,
  ratingCount = 0,
  quickViewProduct,
  regularPrice,
  salePrice,
  onSale,
  inStock,
  badgeLabel,
  categoryLabel,
  imageAspectClassName = "aspect-[4/5]",
}: ProductCardProps) {
  const href = slug ? `/products/${slug}` : "#";
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const dispatch = useAppDispatch();
  const formatPrice = usePriceDisplay();
  const { canSee, rule, isLoggedIn, priceRange } = useCanSeePrice();
  const hasQuickView = Boolean(quickViewProduct);
  const showWishlistButton = useAppSelector(
    (s) => s.runtimeConfig.ui.product.showWishlistButton,
  );

  const colorOptions = useMemo(
    () => getColorOptions(quickViewProduct),
    [quickViewProduct],
  );
  const [selectedColor, setSelectedColor] = useState<string | null>(null);
  const activeColorImage = selectedColor
    ? colorOptions.find((c) => c.name === selectedColor)?.imageSrc
    : null;
  const displayedImageSrc = activeColorImage || imageSrc;

  // priceHtml is already a fully-formatted currency string/range from the
  // backend (e.g. "₦8,500.00 – ₦35,000.00") — formatPrice() expects raw
  // numeric strings and returns null for anything it can't parse as a
  // number, so running priceHtml through it always failed and silently
  // fell back to the single regularPrice, hiding the price range.
  const priceHtmlFormatted = priceHtml ?? null;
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
            <span className="absolute left-3 top-3 z-10 rounded-full bg-foreground/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-background">
              Sold out
            </span>
          ) : onSale ? (
            <span className="absolute left-3 top-3 z-10 rounded-full bg-destructive px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-white">
              Sale
            </span>
          ) : badgeLabel ? (
            <span className="absolute left-3 top-3 z-10 rounded-full bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">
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
                displayedImageSrc ??
                "https://centa-hr.s3.amazonaws.com/019bbc22-ee74-7bfa-a6af-0a801a3d2e24/no-image.jpeg"
              }
              alt={name}
              fill
              className={`object-cover transition-opacity duration-500 ${
                hoverImageSrc && !activeColorImage ? "group-hover:opacity-0" : ""
              }`}
            />
            {hoverImageSrc && !activeColorImage ? (
              <Image
                src={hoverImageSrc}
                alt={name}
                fill
                className="object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
              />
            ) : null}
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
          {categoryLabel ? (
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {categoryLabel}
            </span>
          ) : null}
          <div className="flex items-start justify-between gap-2">
            <Link href={href} onClick={handleMarkRecentlyViewed} className="flex-1">
              <h3 className="font-heading text-lg font-semibold text-foreground line-clamp-2 md:text-xl">
                {name}
              </h3>
            </Link>

            {showWishlistButton && (
              <WishlistButton
                size="size-8"
                className="bg-transparent hover:bg-transparent"
                item={{
                  id,
                  slug,
                  name,
                  regularPrice,
                  salePrice,
                  onSale,
                  priceHtml,
                  image: imageSrc ?? null,
                  rating: averageRating,
                  reviews: ratingCount,
                }}
              />
            )}
          </div>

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

          {colorOptions.length > 0 ? (
            <div className="mt-1 flex items-center gap-2">
              {colorOptions.map((c) => {
                const isSelected = selectedColor === c.name;
                const swatch =
                  colorSwatchMap[c.name] ?? colorSwatchMap.Default;
                return (
                  <button
                    key={c.name}
                    type="button"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setSelectedColor(isSelected ? null : c.name);
                    }}
                    title={c.name}
                    aria-label={`Select ${c.name}`}
                    aria-pressed={isSelected}
                    className={`h-8 w-8 rounded-full border-2 transition-all ${
                      isSelected
                        ? "border-foreground scale-110"
                        : "border-muted-foreground/30 hover:border-foreground/50"
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                );
              })}
            </div>
          ) : null}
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
