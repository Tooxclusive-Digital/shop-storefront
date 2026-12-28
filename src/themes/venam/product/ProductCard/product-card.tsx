/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { Eye } from "lucide-react";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addRecentlyViewed } from "@/store/recentlyViewedSlice";
import {
  useDisplayPriceDisplay,
  useDisplayPriceHtml,
} from "@/features/display-currency/hooks/use-display-money";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import {
  findSwatchHex,
  resolveColorSwatch,
} from "@/shared/constants/product-colors";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { cleanPriceHtml } from "@/shared/utils/cleanPriceHtml";
import { QuickViewDialog } from "../ProductQuickView/quick-view-modal";
import { isColourOption } from "@/features/Products/lib/variant-options";
import { SampleTag } from "@/features/preview/sample-tag";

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
      isColourOption(a.name ?? ""),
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
 * Venam's own product tile — no visual inheritance from modave's
 * ProductCard. Reuses only the theme-agnostic feature-layer bits (price
 * formatting/visibility hooks, recently-viewed tracking, QuickViewDialog)
 * since those carry real business logic, not UI.
 *
 * Started as a copy of lsahome's card because that's the look venam
 * wants, but it's a separate file on purpose: changing venam must never
 * alter lsahome, and vice versa.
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
  // Gates resolveColorSwatch's CSS-keyword fallback — false during SSR
  // and the first client render, so the swatch color matches on both
  // and React doesn't hit a hydration mismatch on the inline style.
  const hydrated = useHydrated();
  const dispatch = useAppDispatch();
  const formatPrice = useDisplayPriceDisplay();
  const displayPriceHtml = useDisplayPriceHtml();
  const { canSee, rule, isLoggedIn, priceRange } = useCanSeePrice();
  const hasQuickView = Boolean(quickViewProduct);
  const showWishlistButton = useAppSelector(
    (s) => s.runtimeConfig.ui.product.showWishlistButton,
  );

  const colorSwatchSource = useMemo(
    () =>
      (quickViewProduct?.attributes ?? []).find((a: any) =>
        isColourOption(a.name ?? ""),
      )?.optionSwatches,
    [quickViewProduct],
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

  // priceHtml is a WooCommerce-style HTML string (can contain <del>/<ins>
  // for a struck-through original price) — it must be injected as HTML,
  // not rendered as JSX text, or the raw tags show up literally.
  const priceHtmlFormatted = displayPriceHtml(cleanPriceHtml(priceHtml));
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
        <div
          className={`relative w-full ${imageAspectClassName} overflow-hidden bg-muted`}
        >
          <SampleTag of={quickViewProduct} />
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
            {/* The base image stays fully opaque and the hover image fades
                in on top of it. Cross-fading both at once dips the tile to
                ~50% opacity mid-transition, which reads as a flicker
                rather than a change of shot.

                Both images also scale slightly on hover, so the swap has
                motion behind it instead of being a pure opacity change.

                The fade uses a near-symmetric curve rather than the
                decelerating one used elsewhere: an ease-out front-loads
                the opacity change, so the swap looks finished in the
                first third of its duration however long that is set. */}
            <Image
              src={displayedImageSrc ?? PRODUCT_IMAGE_PLACEHOLDER}
              alt={name}
              fill
              className="object-cover transition-transform duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
            />
            {hoverImageSrc && !activeColorImage ? (
              <Image
                src={hoverImageSrc}
                alt=""
                aria-hidden
                fill
                className="object-cover opacity-0 transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.45,0,0.55,1)] group-hover:scale-[1.06] group-hover:opacity-100"
              />
            ) : null}
          </Link>

          {/* Wishlist on the image, shown on hover (and keyboard focus),
              so it stays out of the way of the name and price. Always
              there on phones and tablets, which have no hover. */}
          {showWishlistButton && (
            <div className="absolute right-3 top-3 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus-within:opacity-100 touch:opacity-100">
              <WishlistButton
                size="size-9"
                className="bg-background/95 shadow-md hover:bg-background"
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
            </div>
          )}

          {/* No compare control here on purpose — product comparison is a
              premium capability, so venam (a free theme) doesn't carry
              it. Nothing else in the card depends on it. */}

          {/* Quick view: appears with the card's hover state showing its
              full label, then collapses to just the eye once the pointer
              is on the button itself. Phones and tablets have no hover, so
              there it's always just the eye, in the corner: the full pill
              would cover the photo on a small card. */}
          {hasQuickView && (
            <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus-within:opacity-100 touch:left-auto touch:right-3 touch:opacity-100">
              <button
                type="button"
                onClick={() => setQuickViewOpen(true)}
                aria-label="Quick view"
                className="group/qv flex h-10 cursor-pointer items-center justify-center rounded-full bg-background/95 px-5 text-foreground shadow-md transition-[background-color,color,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-primary hover:px-4 hover:text-primary-foreground touch:size-9 touch:px-0 touch:shadow"
              >
                {/* Label and icon share one grid cell and cross-fade, so
                    the pill resizes around the wider of the two rather
                    than jumping when the content swaps. */}
                <span className="grid place-items-center">
                  <span className="col-start-1 row-start-1 whitespace-nowrap text-sm font-medium transition-opacity duration-200 group-hover/qv:opacity-0 touch:hidden">
                    Quick view
                  </span>
                  <Eye
                    className="col-start-1 row-start-1 h-4 w-4 opacity-0 transition-opacity duration-200 group-hover/qv:opacity-100 touch:opacity-100"
                    aria-hidden
                  />
                </span>
              </button>
            </div>
          )}
        </div>

        <div className="mt-3 flex flex-col gap-1">
          {categoryLabel ? (
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {categoryLabel}
            </span>
          ) : null}
          {/* The name alone on its row: with the wishlist button beside
              it, a one-line name left a button-high gap above the price. */}
          <Link href={href} onClick={handleMarkRecentlyViewed}>
            <h3 className="font-heading text-sm font-semibold text-foreground line-clamp-2 md:text-base">
              {name}
            </h3>
          </Link>

          {canSee ? (
            priceHtmlFormatted ? (
              <p className="text-sm font-semibold text-foreground">
                {pricePrefix}
                <span
                  dangerouslySetInnerHTML={{ __html: priceHtmlFormatted }}
                />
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
            <div className="mt-1 flex flex-wrap items-center gap-2">
              {colorOptions.map((c) => {
                const isSelected = selectedColor === c.name;
                // Colours here come off the variations, so the palette
                // hexes are looked up from the product's colour
                // attribute rather than travelling with them.
                const swatch = resolveColorSwatch(
                  c.name,
                  findSwatchHex(colorSwatchSource, c.name),
                  hydrated,
                );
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
