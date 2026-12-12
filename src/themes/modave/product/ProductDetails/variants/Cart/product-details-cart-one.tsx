/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useMemo, useState } from "react";
import { Minus, Plus } from "lucide-react";
import Link from "next/link";
import { Rating } from "@/features/reviews/ui/rating";
import { VariantSelectors } from "@/features/Products/ui/ProductInfo/variant-selectors";
import { WishlistButton } from "@/features/Products/ui/ProductInfo/wishlist-button";
import { AddToCartButton } from "@/features/cart/add-to-cart-button";
import { Share } from "@/shared/ui/share";
import type { Product } from "@/features/Products/types/products";
import { ProductInfoSections } from "@/features/Products/ui/ProductInfo/product-info-sections";
import { useDisplayMoney } from "@/features/display-currency/hooks/use-display-money";
import { LinkedProducts } from "@/features/Products/ui/ProductInfo/linked-products";
import { useLinkedProductsQuery } from "@/features/Products/hooks/use-upsell-products";
import { LINK_COPY } from "@/shared/constants/link-copy";
import { SereneAddToCartSection } from "../../serene-add-to-cart-section";
import { useOptionPicks } from "@/features/Products/hooks/use-option-picks";
import {
  findVariation,
  pickedAttributes,
} from "@/features/Products/lib/variant-options";

export interface ProductDetailsPanelProps {
  product: Product;
  selectedColor?: string | null;
  onSelectColor?: (color: string) => void;
  isModal?: boolean;
  onAddedToCart?: () => void;
  showInfoSections?: boolean;
  /** Pass siteName so Serene-specific hybrid logic can activate */
  siteName?: string;
  /** Fires whenever the currently-selected variant combination (color,
   * size, or any other attribute) resolves to a different image than
   * before — lets the gallery swap on ANY attribute change, not just
   * color, whenever that specific variant actually has its own photo. */
  onActiveVariantImageChange?: (src: string | null) => void;
  /** Non-colour options as buttons (default) or dropdowns (venam). */
  optionsAs?: "buttons" | "dropdown";
}

const norm = (s?: string | null) => (s ?? "").trim().toLowerCase();

export function ProductDetailsCartOne({
  product,
  selectedColor,
  onSelectColor,
  isModal,
  onAddedToCart,
  showInfoSections = true,
  siteName,
  onActiveVariantImageChange,
  optionsAs,
}: ProductDetailsPanelProps) {
  const [quantity, setQuantity] = useState<string>("1");

  const formatMoney = useDisplayMoney();

  /** Only Serene gets the hybrid pre-order/quote flow */
  const isSerene = norm(siteName) === "serene";

  // Options by whatever the merchant called them (Size, Shade, Length…);
  // the colour is held by the page so the gallery can follow it.
  const { options, colourOption, others, picks, pick, pickedColour } =
    useOptionPicks(product.attributes, {
      value: selectedColor,
      onChange: onSelectColor,
    });
  const effectiveColor = pickedColour;

  const rating = Number(product.average_rating ?? 0);
  const reviews = product.rating_count ?? 0;

  const activeVariation = useMemo(
    () => findVariation(product.variations as any[], picks),
    [product.variations, picks],
  );
  // Picks no variant matches: never fall back to another variant, or the
  // shopper pays for one shade and gets another.
  const isUnavailable =
    (product.variations?.length ?? 0) > 0 && !activeVariation;
  const selectedAttributes = pickedAttributes(options, picks);

  const maxQty = useMemo(() => {
    const vAny = activeVariation as any | null;
    const pAny = product as any;
    if (vAny?.manage_stock) return Number(vAny.stock_quantity ?? 0);
    if (pAny?.manage_stock) return Number(pAny.stock_quantity ?? 0);
    return 10;
  }, [activeVariation, product]);

  const isInStock = useMemo(() => {
    const vAny = activeVariation as any | null;
    const pAny = product as any;
    if (vAny?.manage_stock) return Number(vAny.stock_quantity ?? 0) > 0;
    if (pAny?.manage_stock) return Number(pAny.stock_quantity ?? 0) > 0;
    if (vAny?.stock_status) return vAny.stock_status === "instock";
    if (pAny?.stock_status) return pAny.stock_status === "instock";
    return true;
  }, [activeVariation, product]);

  // Non-Serene: clamp qty to stock cap as before
  useEffect(() => {
    if (isSerene) return; // Serene manages its own qty — no clamping
    const cap = Math.min(10, Math.max(1, maxQty || 0));
    if (!isInStock || cap <= 0) {
      setQuantity("1");
      return;
    }
    setQuantity((q) => String(Math.min(Math.max(1, Number(q)), cap)));
  }, [maxQty, isInStock, activeVariation?.id, isSerene]);

  const canAddToCart =
    !isUnavailable &&
    isInStock &&
    Number(quantity) <= Math.min(10, Math.max(1, maxQty || 0));

  // The active variant's OWN image, no hero fallback — used to decide
  // whether to swap the gallery at all. A variant with no distinct photo
  // (e.g. most size-only variants) should leave the gallery as-is rather
  // than snapping back to the hero image.
  const activeVariantOwnImage = useMemo(() => {
    if (!activeVariation) return null;
    const av: any = activeVariation;
    return (
      av.image?.src ??
      av.image?.url ??
      av.images?.[0]?.src ??
      av.images?.[0]?.url ??
      null
    );
  }, [activeVariation]);

  const variationImageSrc = useMemo(() => {
    const hero = product.images?.[0]?.src ?? null;
    return activeVariantOwnImage ?? hero;
  }, [activeVariantOwnImage, product.images]);

  // Notify the gallery whenever the selected variant combination
  // (whichever attribute changed — color, size, anything) resolves to a
  // variant with its own image. Generic by design: no attribute is
  // special-cased here, unlike the color-only sync this replaces.
  useEffect(() => {
    onActiveVariantImageChange?.(activeVariantOwnImage);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeVariantOwnImage]);

  const { regularPrice, salePrice, onSale } = useMemo(() => {
    const vAny = activeVariation as any | null;
    const pAny = product as any;

    const finalRegular =
      vAny?.regular_price ||
      vAny?.price ||
      pAny?.regular_price ||
      pAny?.price ||
      null;
    const finalSale = vAny?.sale_price || pAny?.sale_price || null;
    const finalOnSale = (vAny?.on_sale || pAny?.on_sale) ?? false;

    return {
      regularPrice: finalRegular,
      salePrice: finalSale,
      onSale: finalOnSale,
    };
  }, [activeVariation, product]);

  const formattedRegular =
    regularPrice != null ? formatMoney(Number(regularPrice)) : null;
  const formattedSale =
    salePrice != null ? formatMoney(Number(salePrice)) : null;

  const { data: crossSells = [], isLoading: crossSellsLoading } =
    useLinkedProductsQuery(product.id, "cross_sell", true);
  const copy = LINK_COPY["cross_sell"];

  // Non-Serene qty cap (unchanged behaviour)
  const qtyOptionsCount = Math.min(10, Math.max(1, maxQty || 0));

  return (
    <div className="flex flex-col h-full overflow-y-auto p-4">
      <header className="text-left mb-3">
        <h1 className="text-lg md:text-2xl font-semibold">{product.name}</h1>
        <div
          className="my-2 text-xs md:text-sm text-muted-foreground prose prose-sm prose-p:mt-0 prose-p:mb-2"
          dangerouslySetInnerHTML={{ __html: product.description }}
        />
        {isModal && (
          <div className="mt-4 text-xs md:text-sm text-muted-foreground">
            <span>Get All The Details.</span>
            <Link
              href={`/products/${product.slug}`}
              className="font-semibold underline ml-1"
            >
              View Full Page
            </Link>
          </div>
        )}
      </header>

      <div className="flex flex-col gap-4 pb-6">
        <Rating
          rating={rating}
          reviews={reviews}
          boughtBy={product.bought_by}
        />

        <VariantSelectors
          colourOption={colourOption}
          others={others}
          picks={picks}
          onPick={pick}
          variations={product.variations}
          optionsAs={optionsAs}
        />

        <div className="flex items-center justify-between gap-3">
          <div className="flex flex-col">
            {onSale && formattedSale && formattedRegular ? (
              <div className="flex items-baseline gap-2">
                <span className="text-sm md:text-base line-through text-muted-foreground">
                  {formattedRegular}
                </span>
                <span className="text-base md:text-lg font-semibold text-primary">
                  {formattedSale}
                </span>
              </div>
            ) : formattedRegular ? (
              <span className="text-base md:text-lg font-semibold">
                {formattedRegular}
              </span>
            ) : (
              <span className="text-base md:text-lg font-semibold">
                Price unavailable
              </span>
            )}
          </div>
        </div>

        {/* ✅ Serene: hybrid Add to Cart / Pre-order section */}
        {isSerene ? (
          <SereneAddToCartSection
            product={product}
            activeVariation={activeVariation}
            quantity={quantity}
            setQuantity={setQuantity}
            maxQty={maxQty}
            isInStock={isInStock}
            regularPrice={regularPrice}
            salePrice={salePrice}
            onSale={onSale}
            variationImageSrc={variationImageSrc}
            effectiveColor={effectiveColor}
            selectedAttributes={selectedAttributes}
            isUnavailable={isUnavailable}
            onAddedToCart={onAddedToCart}
          />
        ) : (
          /* ✅ All other stores: existing behaviour, untouched */
          <div className="flex flex-col gap-3">
            {/* Stepper and cart button share one row, matching lsahome's
                PDP. The "Quantity" label is dropped — the −/+ controls
                around a number are already unambiguous, and the
                aria-labels carry the meaning for screen readers. h-11 on
                both keeps them the same height. */}
            <div className="flex items-stretch gap-3">
              <div className="flex shrink-0 items-center">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) => String(Math.max(1, Number(q) - 1)))
                  }
                  disabled={!isInStock}
                  className="flex h-11 w-10 cursor-pointer items-center justify-center border border-border text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Decrease quantity"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="flex h-11 w-12 items-center justify-center border-y border-border bg-background text-sm font-medium text-foreground">
                  {quantity}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((q) =>
                      String(Math.min(qtyOptionsCount, Number(q) + 1)),
                    )
                  }
                  disabled={!isInStock}
                  className="flex h-11 w-10 cursor-pointer items-center justify-center border border-border text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                  aria-label="Increase quantity"
                >
                  <Plus className="h-4 w-4" />
                </button>
              </div>

              <AddToCartButton
                slug={product.slug}
                quantity={Number(quantity)}
                onAddedToCart={onAddedToCart}
                disabled={!canAddToCart}
                variantId={activeVariation?.id as unknown as string}
                name={product.name}
                image={variationImageSrc}
                unitPrice={Number(salePrice ?? regularPrice ?? 0)}
                maxQty={maxQty}
                description={product.short_description}
                size="lg"
                className="h-11! w-full max-w-xs rounded-xs! bg-primary text-primary-foreground hover:bg-primary/90"
                attributes={selectedAttributes}
              />

              <WishlistButton
                item={{
                  id: product.id,
                  slug: product.slug,
                  name: product.name,
                  regularPrice,
                  salePrice,
                  onSale,
                  image: variationImageSrc,
                }}
              />
            </div>

            {isUnavailable ? (
              <p className="text-xs text-destructive mt-1">
                This combination isn&apos;t available. Try another option.
              </p>
            ) : !isInStock ? (
              <p className="text-xs text-destructive mt-1">
                This variant is currently out of stock.
              </p>
            ) : maxQty > 0 && maxQty <= 10 ? (
              <p className="text-[11px] text-muted-foreground mt-1">
                Only {maxQty} left
              </p>
            ) : null}

            <div className="mt-2 border-t border-border pt-6">
              <Share
                title={product.name}
                image={variationImageSrc ?? product.images?.[0]?.src ?? null}
              />
            </div>
          </div>
        )}

        <div className="mt-2 flex md:hidden">
          <Link
            href={`/products/${product.slug}`}
            className="text-xs text-muted-foreground hover:text-foreground"
          >
            Get all the details.{" "}
            <span className="font-semibold underline">View full page</span>
          </Link>
        </div>
      </div>

      {showInfoSections && !isModal ? (
        <ProductInfoSections product={product} />
      ) : null}

      <LinkedProducts
        products={crossSells}
        loading={crossSellsLoading}
        title={copy.title}
        subtitle={copy.subtitle}
      />
    </div>
  );
}
