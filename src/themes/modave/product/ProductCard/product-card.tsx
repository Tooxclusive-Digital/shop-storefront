/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import Image from "next/image";
import { FaPlus } from "react-icons/fa6";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { Button } from "@/shared/ui/button";
// import { Rating } from "@/features/reviews/ui/rating";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addRecentlyViewed } from "@/store/recentlyViewedSlice";
import { QuickViewDialog } from "../ProductQuickView/quick-view-modal";

import dynamic from "next/dynamic";
import {
  useDisplayPriceDisplay,
  useDisplayPriceHtml,
} from "@/features/display-currency/hooks/use-display-money";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { cleanPriceHtml } from "@/shared/utils/cleanPriceHtml";
import { SampleTag } from "@/features/preview/sample-tag";

const WishlistButton = dynamic(
  () =>
    import("@/features/Products/ui/ProductInfo/wishlist-button").then(
      (m) => m.WishlistButton,
    ),
  { ssr: false },
);

export interface ProductCardProps {
  id: number | string;
  name: string;
  slug?: string;
  permalink?: string;
  imageSrc?: string | null;
  /** Second gallery image — accepted for prop-shape parity with
   * lsahome's card (shared callers like ShopPageClient pass it
   * unconditionally); modave doesn't yet crossfade to it on hover. */
  hoverImageSrc?: string | null;
  priceHtml?: string | null; // 👈 bring this back
  averageRating?: number;
  ratingCount?: number;
  tagLabel?: string;
  quickViewProduct?: any;
  regularPrice?: string;
  salePrice?: string;
  onSale?: boolean;
  inStock?: boolean;
  size?: "compact" | "default" | "large";
}

const norm = (s?: string | null) => (s ?? "").trim().toLowerCase();
const SOLD_OUT_BADGE_EXCLUDED_STORES = ["serene", "greysteed"];

export function ProductCard({
  id,
  name,
  slug,
  imageSrc,
  priceHtml,
  averageRating = 0,
  ratingCount = 0,
  tagLabel,
  quickViewProduct,
  regularPrice,
  salePrice,
  onSale,
  inStock,
  size = "default",
}: ProductCardProps) {
  const href = slug ? `/products/${slug}` : "#";
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const dispatch = useAppDispatch();
  const formatPrice = useDisplayPriceDisplay();
  const displayPriceHtml = useDisplayPriceHtml();
  const { canSee, rule, isLoggedIn, priceRange } = useCanSeePrice();
  const hasQuickView = Boolean(quickViewProduct);
  // priceHtml is a WooCommerce-style HTML string (can contain <del>/<ins>
  // for a struck-through original price) — it must be injected as HTML,
  // not rendered as JSX text, or the raw tags show up literally.
  const priceHtmlFormatted = displayPriceHtml(cleanPriceHtml(priceHtml));
  const regularFormatted = formatPrice(regularPrice);
  const saleFormatted = formatPrice(salePrice);

  const showWishListButton = useAppSelector(
    (s) => s.runtimeConfig.ui.product.showWishlistButton,
  );
  const storeName = useAppSelector((s) => s.runtimeConfig.store?.name);
  const showSoldOutBadge =
    inStock === false &&
    !SOLD_OUT_BADGE_EXCLUDED_STORES.includes(norm(storeName));

  const pricePrefix = priceRange ? "From " : "";

  const priceClass =
    size === "compact"
      ? "text-xs md:text-sm"
      : size === "large"
        ? "text-[15px] md:text-lg"
        : "text-sm md:text-lg";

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
        averageRating: averageRating,
        ratingCount: ratingCount,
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

  // Sales badge logic can be added here if needed

  const discountPercent =
    onSale && regularPrice && salePrice
      ? Math.round(
          ((Number(regularPrice) - Number(salePrice)) / Number(regularPrice)) *
            100,
        )
      : null;

  return (
    <>
      <article
        className="
          group
          flex flex-col
          w-full
          overflow-hidden
          transition
          hover:-translate-y-1
          mt-10
          
        "
      >
        {/* Image */}
        <div className="relative w-full aspect-square overflow-hidden">
          <SampleTag of={quickViewProduct} />
          {tagLabel && (
            <span
              className="
                absolute left-3 top-3 z-10
                px-3 py-1
                rounded-full
                bg-background/90 text-xs
                md:text-[9px] text-[7px] font-medium uppercase
                text-muted-foreground
              "
            ></span>
          )}

          {discountPercent && discountPercent > 0 && (
            <span
              className="
      absolute right-3 top-3 z-10
      px-3 py-1
      rounded-full
      bg-destructive text-primary-foreground
      text-xs md:text-[15px] text-[9px]
      font-bold
      shadow
    "
            >
              -{discountPercent}%
            </span>
          )}

          {showSoldOutBadge && (
            <span
              className="
                absolute left-3 top-3 z-10
                px-3 py-1
                rounded-full
                bg-foreground/80 text-background
                text-xs md:text-[9px] text-[7px] font-semibold uppercase
                shadow
              "
            >
              Sold out
            </span>
          )}

          <Link
            href={href}
            onClick={handleMarkRecentlyViewed}
            className="relative block aspect-square overflow-hidden"
          >
            <Image
              src={imageSrc ?? PRODUCT_IMAGE_PLACEHOLDER}
              alt={name}
              fill
              className="object-cover transition-transform duration-300 group-hover:scale-105"
            />
          </Link>

          {/* Slides up on hover. Phones and tablets have no hover, so there
              it's a small round button that's always in the corner. */}
          {hasQuickView && (
            <div
              className="
                absolute inset-x-0 bottom-0 bg-secondary
                opacity-0 translate-y-full
                transition
                group-hover:opacity-100 group-hover:translate-y-0
                touch:left-auto touch:right-3
                touch:bottom-3 touch:rounded-full
                touch:opacity-100 touch:translate-y-0
              "
            >
              <Button
                className="
                  pointer-events-auto
                  w-full
                  bg-white
                  p-5
                  text-sm font-bold
                  text-center
                  rounded-none
                  cursor-pointer
                  gap-2
                  border-none
                  touch:size-9 touch:p-0
                  touch:rounded-full touch:shadow
                "
                variant="clean"
                type="button"
                aria-label="Quick view"
                onClick={() => setQuickViewOpen(true)}
              >
                <FaPlus />
                <span className="touch:hidden">Quick view</span>
              </Button>
            </div>
          )}
        </div>

        {/* Content */}
        <div className="p-1 flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <Link
              href={href}
              className="flex-1"
              onClick={handleMarkRecentlyViewed}
            >
              <h3
                className={`${priceClass} font-semibold text-foreground line-clamp-2 mt-4`}
              >
                {name}
              </h3>
            </Link>

            {showWishListButton && (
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
                  priceHtml, // 👈 add this if you have it
                  image: imageSrc ?? null,
                  rating: averageRating,
                  reviews: ratingCount,
                }}
              />
            )}
          </div>

          {canSee ? (
            /* ================= PRICE VISIBLE ================= */
            priceHtmlFormatted ? (
              <p className={`${priceClass} font-semibold text-foreground`}>
                {pricePrefix}
                <span dangerouslySetInnerHTML={{ __html: priceHtmlFormatted }} />
              </p>
            ) : saleFormatted && regularFormatted ? (
              <div className={`flex items-center gap-2 text-lg ${priceClass}`}>
                <span className="line-through text-muted-foreground">
                  {regularFormatted}
                </span>
                <span className="text-primary font-semibold">
                  {pricePrefix}
                  {saleFormatted}
                </span>
              </div>
            ) : regularFormatted ? (
              <p className="text-xs md:text-lg font-semibold text-foreground">
                {pricePrefix}
                {regularFormatted}
              </p>
            ) : (
              <p className="text-xs md:text-lg font-semibold text-foreground">
                Price unavailable
              </p>
            )
          ) : (
            /* ================= PRICE HIDDEN ================= */
            <div className="rounded-lg">
              {rule === "loggedInOnly" && !isLoggedIn ? (
                <p className="text-[14px] text-muted-foreground">
                  <Link href="/login" className="underline font-medium">
                    Login
                  </Link>{" "}
                  to see pricing.
                </p>
              ) : (
                <div>
                  <p className="text-[11px] text-muted-foreground">
                    Pricing is provided via quote based on your selections and
                    quantity.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* <Rating rating={averageRating} reviews={ratingCount} /> */}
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
