"use client";

import { useCallback } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/shared/ui/button";
import { AddToCartButton } from "@/features/cart/add-to-cart-button";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addRecentlyViewed } from "@/store/recentlyViewedSlice";
import { usePriceDisplay } from "@/shared/hooks/use-price-display";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { cleanPriceHtml } from "@/shared/utils/cleanPriceHtml";
import type { ProductCardProps } from "./product-card";

// Matches ProductCard: the wishlist button pulls in store state it only
// needs once rendered, so it stays out of the initial chunk.
const WishlistButton = dynamic(
  () =>
    import("@/features/Products/ui/ProductInfo/wishlist-button").then(
      (m) => m.WishlistButton,
    ),
  { ssr: false },
);

/**
 * Venam's list-view row — the same product as ProductCard, laid out
 * horizontally: image left, name/price/description right.
 *
 * Paired with venam's two-option view switcher, where the grid icon
 * shows cards and the list icon shows these. Deliberately quieter than
 * the card: no hover crossfade, no quick-view, no colour swatches. A
 * shopper switching to list wants to scan names and prices down a
 * column, and hover choreography works against that.
 *
 * Price handling mirrors ProductCard exactly — same hooks, same
 * priceHtml-vs-regular/sale fallback chain — so the two views can never
 * disagree about what a product costs.
 */
export function ProductListRow({
  id,
  name,
  slug,
  imageSrc,
  priceHtml,
  regularPrice,
  salePrice,
  onSale,
  inStock = true,
  averageRating = 0,
  ratingCount = 0,
  categoryLabel,
  quickViewProduct,
}: ProductCardProps) {
  const href = slug ? `/products/${slug}` : "#";
  const dispatch = useAppDispatch();
  const formatPrice = usePriceDisplay();
  const { canSee, priceRange } = useCanSeePrice();
  const showWishlistButton = useAppSelector(
    (s) => s.runtimeConfig.ui.product.showWishlistButton,
  );

  // A variable product can't go straight into the cart — the shopper has
  // to pick a variant first — so those link to the PDP the way the card's
  // "Select options" does. Only simple products get a real add button.
  const isVariable = quickViewProduct?.type === "variable";
  const unitPrice = Number(
    quickViewProduct?.price ?? salePrice ?? regularPrice ?? NaN,
  );
  const canAddDirectly =
    !isVariable && inStock && canSee && Number.isFinite(unitPrice);

  // See ProductCard: priceHtml is a WooCommerce-style HTML string that
  // may carry <del>/<ins>, so it has to be injected rather than rendered
  // as text.
  const priceHtmlFormatted = cleanPriceHtml(priceHtml);
  const regularFormatted = formatPrice(regularPrice);
  const saleFormatted = formatPrice(salePrice);
  const pricePrefix = priceRange ? "From " : "";

  // The listing endpoint returns `description` as stored, which can carry
  // HTML from the product editor. Rendered as plain text rather than
  // injected: this is a clamped two-line summary, so headings or lists
  // would either break the layout or sit invisibly in the DOM behind the
  // clamp. The PDP renders the real markup.
  const descriptionText = (quickViewProduct?.description ?? "")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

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
    // The row is not one big <Link>: it carries its own buttons, and a
    // button inside an anchor is invalid HTML that browsers recover from
    // unpredictably. The image and title link individually instead.
    <article className="group flex gap-4 py-6 sm:gap-8">
      {/* The image is the row's only navigation, so it carries the
          accessible name — it can't stay aria-hidden the way it could
          when the title was also a link. */}
      <Link
        href={href}
        onClick={handleMarkRecentlyViewed}
        aria-label={name}
        className="group/img shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50"
      >
        <div
          // Same 4/5 portrait ratio as the grid card's tile, so a product
          // keeps its shape when the shopper switches views — a square
          // crop here would re-frame every image mid-toggle.
          className="relative aspect-[4/5] w-40 shrink-0 overflow-hidden bg-muted sm:w-56 lg:w-80"
        >
          {imageSrc ? (
            <Image
              src={imageSrc}
              alt={name}
              fill
              sizes="(max-width: 640px) 160px, (max-width: 1024px) 224px, 320px"
              // Scales on the image's own hover, not the row's: the row is no
              // longer a link, so a zoom triggered from anywhere in it would
              // suggest the whole row is clickable.
              className="object-cover transition-transform duration-300 group-hover/img:scale-[1.04]"
            />
          ) : null}

          {onSale ? (
            <span className="absolute left-0 top-0 bg-primary px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-primary-foreground">
              Sale
            </span>
          ) : null}
        </div>
      </Link>

      <div className="flex min-w-0 flex-1 flex-col justify-start gap-1 py-1">
        {categoryLabel ? (
          <p className="text-xs uppercase tracking-wide text-muted-foreground">
            {categoryLabel}
          </p>
        ) : null}

        <h3 className="font-heading text-sm font-semibold text-foreground line-clamp-2 md:text-base">
          {name}
        </h3>

        {descriptionText ? (
          <p className="text-sm text-muted-foreground line-clamp-2">
            {descriptionText}
          </p>
        ) : null}

        {canSee ? (
          priceHtmlFormatted ? (
            <p className="mt-0.5 text-sm font-semibold text-foreground">
              {pricePrefix}
              <span dangerouslySetInnerHTML={{ __html: priceHtmlFormatted }} />
            </p>
          ) : saleFormatted && regularFormatted ? (
            <div className="mt-0.5 flex items-center gap-2 text-sm">
              <span className="text-muted-foreground line-through">
                {regularFormatted}
              </span>
              <span className="font-semibold text-primary">
                {pricePrefix}
                {saleFormatted}
              </span>
            </div>
          ) : regularFormatted ? (
            <p className="mt-0.5 text-sm font-semibold text-foreground">
              {pricePrefix}
              {regularFormatted}
            </p>
          ) : null
        ) : null}

        {!inStock ? (
          <p className="text-xs font-medium text-muted-foreground">Sold out</p>
        ) : null}

        {/* Actions — always visible, not hover-revealed. The list view is
            for scanning and acting, and hover-only controls are
            unreachable on touch anyway. */}
        {/* Capped rather than full-width: the row spans the page in list
            view, and a CTA stretched across it outweighs the product. */}
        <div className="mt-2 flex w-full max-w-xs items-center gap-2">
          {canAddDirectly ? (
            <AddToCartButton
              slug={slug ?? ""}
              name={name}
              image={imageSrc ?? null}
              unitPrice={unitPrice}
              size="sm"
              className="h-9 w-[30%] min-w-20"
            />
          ) : (
            <Button
              asChild
              size="sm"
              variant="outline"
              className="h-9 w-[30%] min-w-20"
            >
              <Link href={href} onClick={handleMarkRecentlyViewed}>
                {inStock ? "Select options" : "View product"}
              </Link>
            </Button>
          )}

          {showWishlistButton ? (
            <WishlistButton
              size="size-9"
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
          ) : null}
        </div>
      </div>
    </article>
  );
}
