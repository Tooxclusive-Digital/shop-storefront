/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useCallback, useMemo } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { Eye, Scale } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addRecentlyViewed } from "@/store/recentlyViewedSlice";
import {
  toggleCompare,
  selectCompareItems,
  MAX_COMPARE_ITEMS,
} from "@/store/compareSlice";
import { usePriceDisplay } from "@/shared/hooks/use-price-display";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import {
  findSwatchHex,
  resolveColorSwatch,
} from "@/shared/constants/product-colors";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { isProductInStock } from "@/shared/utils/product-stock";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { cleanPriceHtml } from "@/shared/utils/cleanPriceHtml";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/shared/ui/tooltip";
import { QuickViewDialog } from "../ProductQuickView/quick-view-modal";
import { isColourOption } from "@/features/Products/lib/variant-options";
import { SwatchStrip } from "./swatch-strip";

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

/** "₦115,000.00" -> "₦115,000": a card shows whole prices without decimals. */
function wholeAmount(formatted: string | null): string | null {
  return formatted ? formatted.replace(/\.00(?=\D|$)/g, "") : null;
}

/** The lowest price in a "10000 - 15000" range, or the price itself. */
function lowestPrice(value?: string | null): string | null {
  if (!value) return null;
  return value.split(/[-\u2013]/)[0].trim() || null;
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
  const compareItems = useAppSelector(selectCompareItems);
  // Compare state is hydrated from localStorage, which the server cannot
  // see: SSR always renders "not compared / not full", so reading the
  // store directly on the first client render changes `aria-pressed` and
  // `disabled` and trips a hydration mismatch. Hold the server's answer
  // until after mount, then switch to the real state.
  const storeReady = useHydrated();

  const compared =
    storeReady &&
    compareItems.some((i) => (slug && i.slug ? i.slug === slug : i.id === id));
  // A full tray can't take another product, but the ones already in it
  // must stay clickable so they can be removed.
  const compareFull =
    storeReady && compareItems.length >= MAX_COMPARE_ITEMS && !compared;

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
  const priceHtmlFormatted = cleanPriceHtml(priceHtml);
  // A product with several prices sends its range as priceHtml
  // ("₦115,000.00 – ₦125,000.00") and its lowest price as regularPrice;
  // the card shows that lowest one as "From ₦115,000", like Brooklinen's.
  const isRange = /\u2013/.test(priceHtmlFormatted ?? "");
  const regularFormatted = wholeAmount(formatPrice(lowestPrice(regularPrice)));
  const saleFormatted = wholeAmount(formatPrice(lowestPrice(salePrice)));
  const regularAmount = Number(lowestPrice(regularPrice));
  const saleAmount = Number(lowestPrice(salePrice));
  const hasSale =
    Boolean(onSale && saleFormatted && regularFormatted) &&
    saleAmount > 0 &&
    saleAmount < regularAmount;
  const percentOff = hasSale
    ? Math.round((1 - saleAmount / regularAmount) * 100)
    : 0;
  const showFrom = isRange || priceRange;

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

  const handleToggleCompare = useCallback(() => {
    dispatch(
      toggleCompare({
        id,
        slug,
        name,
        image: imageSrc ?? null,
        regularPrice,
        salePrice,
        onSale,
        priceHtml,
        // Not the inStock prop: several grids never pass it, leaving it
        // undefined, which the table then reads as "in stock". Derive it
        // from the full product, exactly as the rails do.
        inStock: quickViewProduct
          ? isProductInStock(quickViewProduct)
          : inStock,
        // Names only — the table lists them as text, and storing the
        // variant images too would bloat localStorage for no gain.
        colors: colorOptions.map((c) => c.name),
        // categoryLabel is only supplied by product-rail, so it is
        // undefined on the shop/collection grids. quickViewProduct is
        // the full product and always carries categories — prefer it,
        // and keep the prop as a fallback for the PDP's related rail.
        category:
          quickViewProduct?.categories?.[0]?.name ?? categoryLabel ?? null,
        averageRating,
        ratingCount,
        productType: quickViewProduct?.type ?? null,
        product: quickViewProduct ?? null,
      }),
    );
  }, [
    dispatch,
    id,
    slug,
    name,
    imageSrc,
    regularPrice,
    salePrice,
    onSale,
    priceHtml,
    inStock,
    colorOptions,
    categoryLabel,
    averageRating,
    ratingCount,
    quickViewProduct,
  ]);
  return (
    <>
      <article className="group flex flex-col w-full">
        <div
          className={`relative w-full ${imageAspectClassName} overflow-hidden bg-muted`}
        >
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
              className="object-cover transition-transform duration-900 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
            />
            {hoverImageSrc && !activeColorImage ? (
              <Image
                src={hoverImageSrc}
                alt=""
                aria-hidden
                fill
                className="object-cover opacity-0 transition-[opacity,transform] duration-900 ease-[cubic-bezier(0.45,0,0.55,1)] group-hover:scale-[1.06] group-hover:opacity-100"
              />
            ) : null}
          </Link>

          {/* Compare — revealed with the rest of the card's controls on
              hover. Tooltip carries the label so it stays a plain icon. */}
          <div className="absolute right-3 top-3 z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus-within:opacity-100">
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={handleToggleCompare}
                  disabled={compareFull}
                  aria-label="Compare"
                  aria-pressed={compared}
                  className={`flex h-9 w-9 cursor-pointer items-center justify-center rounded-full shadow transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-50 ${
                    compared
                      ? "bg-primary text-primary-foreground"
                      : "bg-background/90 text-foreground hover:bg-primary hover:text-primary-foreground"
                  }`}
                >
                  <Scale className="h-4 w-4" />
                </button>
              </TooltipTrigger>
              <TooltipContent side="left">
                {compareFull
                  ? `Compare list is full (${MAX_COMPARE_ITEMS})`
                  : compared
                    ? "Remove from compare"
                    : "Compare"}
              </TooltipContent>
            </Tooltip>
          </div>

          {/* Quick view: appears with the card's hover state showing its
              full label, then collapses to just the eye once the pointer
              is on the button itself. */}
          {hasQuickView && (
            <div className="absolute inset-x-0 bottom-3 z-10 flex justify-center opacity-0 transition-opacity duration-300 group-hover:opacity-100 focus-within:opacity-100">
              <button
                type="button"
                onClick={() => setQuickViewOpen(true)}
                aria-label="Quick view"
                className="group/qv flex h-10 cursor-pointer items-center justify-center rounded-full bg-background/95 px-5 text-foreground shadow-md transition-[background-color,color,padding] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-primary hover:px-4 hover:text-primary-foreground"
              >
                {/* Label and icon share one grid cell and cross-fade, so
                    the pill resizes around the wider of the two rather
                    than jumping when the content swaps. */}
                <span className="grid place-items-center">
                  <span className="col-start-1 row-start-1 whitespace-nowrap text-sm font-medium transition-opacity duration-200 group-hover/qv:opacity-0">
                    Quick view
                  </span>
                  <Eye
                    className="col-start-1 row-start-1 h-4 w-4 opacity-0 transition-opacity duration-200 group-hover/qv:opacity-100"
                    aria-hidden
                  />
                </span>
              </button>
            </div>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-1.5">
          {categoryLabel ? (
            <span className="text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {categoryLabel}
            </span>
          ) : null}
          <div className="flex items-start justify-between gap-2">
            <Link
              href={href}
              onClick={handleMarkRecentlyViewed}
              className="flex-1"
            >
              {/* Brooklinen's weight and size: the name leads the card,
                  bolder and larger than the price under it. */}
              <h3 className="font-sans text-[15px] font-semibold leading-snug tracking-[-0.01em] text-foreground line-clamp-2 md:text-lg">
                {name}
              </h3>
            </Link>

            {/* Pulled into the line's height: at full size the button made
                the row taller than a one-line name, which left a gap
                above the price. */}
            {showWishlistButton && (
              <WishlistButton
                size="size-8"
                className="-my-1.5 shrink-0 bg-transparent hover:bg-transparent"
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
            regularFormatted || saleFormatted ? (
              // One line, as Brooklinen sets it: an optional "From", the
              // was-price struck through in grey, the price in bold, and
              // the saving in green.
              <p className="flex flex-wrap items-baseline gap-x-2 text-sm text-foreground md:text-base">
                {showFrom ? <span>From</span> : null}
                {hasSale ? (
                  <>
                    <span className="text-muted-foreground line-through">
                      {regularFormatted}
                    </span>
                    <span className="font-semibold">{saleFormatted}</span>
                    {percentOff > 0 ? (
                      <span className="text-xs font-semibold text-emerald-700 md:text-sm">
                        {percentOff}% off
                      </span>
                    ) : null}
                  </>
                ) : (
                  <span className="font-semibold">
                    {regularFormatted ?? saleFormatted}
                  </span>
                )}
              </p>
            ) : priceHtmlFormatted ? (
              <p className="text-sm font-semibold text-foreground md:text-base">
                <span
                  dangerouslySetInnerHTML={{ __html: priceHtmlFormatted }}
                />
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
            // 24px rounded squares on one line, like Brooklinen's cards:
            // big enough to read a colour and tap it, kept to a single
            // row however many colours there are, with chevrons when
            // they don't all fit.
            <SwatchStrip label="Colours">
              {colorOptions.map((c) => {
                const isSelected = selectedColor === c.name;
                // Colours here come off the variations, so the palette
                // hexes are looked up from the product's colour
                // attribute rather than travelling with them.
                const swatch = resolveColorSwatch(
                  c.name,
                  findSwatchHex(colorSwatchSource, c.name),
                  storeReady,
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
                    className={`h-6 w-6 shrink-0 cursor-pointer rounded-[4px] border transition-[border-color,box-shadow] ${
                      isSelected
                        ? "border-foreground ring-1 ring-foreground ring-offset-2 ring-offset-background"
                        : "border-muted-foreground/30 hover:border-foreground/50"
                    }`}
                    style={{ backgroundColor: swatch }}
                  />
                );
              })}
            </SwatchStrip>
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
