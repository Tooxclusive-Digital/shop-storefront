/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { Minus, Plus, Star, Truck, RotateCcw, ShieldCheck } from "lucide-react";
import type { Product } from "@/features/Products/types/products";
import { Button } from "@/shared/ui/button";
import { AddToCartButton } from "@/features/cart/add-to-cart-button";
import { useMoney } from "@/shared/hooks/use-money";
import { VariantSelector, type ResolvedVariant } from "./variant-selector";
import { MonogramPdpPrompt } from "../../monogram/monogram-pdp-prompt";
import { resolveMonogramKind } from "../../monogram/monogram-eligibility";

const WishlistButton = dynamic(
  () =>
    import("@/features/Products/ui/ProductInfo/wishlist-button").then(
      (m) => m.WishlistButton,
    ),
  { ssr: false },
);

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={`h-3.5 w-3.5 ${
            s <= Math.round(rating)
              ? "fill-primary text-primary"
              : "text-muted-foreground/30"
          }`}
        />
      ))}
    </div>
  );
}

interface ProductDetailsProps {
  product: Product;
  categoryLabel?: string;
  onActiveVariantImageChange?: (src: string | null) => void;
}

/** lsahome's own product-details panel — category eyebrow, name, rating,
 * price, stock-urgency banner, variant selector, quantity + add-to-cart,
 * wishlist, and trust signals. No visual inheritance from modave's
 * ProductDetails/ProductDetailsCartOne. */
export function ProductDetails({
  product,
  categoryLabel,
  onActiveVariantImageChange,
}: ProductDetailsProps) {
  const formatMoney = useMoney();
  const [quantity, setQuantity] = useState(1);
  const [resolved, setResolved] = useState<ResolvedVariant | null>(null);

  const handleVariantChange = (next: ResolvedVariant) => {
    setResolved(next);
    onActiveVariantImageChange?.(next.variantOwnImage);
    setQuantity((q) => {
      const cap = Math.min(10, Math.max(1, next.maxQty || 0));
      if (!next.isInStock || cap <= 0) return 1;
      return Math.min(Math.max(1, q), cap);
    });
  };

  const rating = Number(product.average_rating ?? 0);
  const reviewCount = product.rating_count ?? 0;

  const regularPrice =
    resolved?.regularPrice ?? product.regular_price ?? product.price;
  const salePrice = resolved?.salePrice ?? product.sale_price;
  const onSale = resolved?.onSale ?? product.on_sale ?? false;
  const isInStock = resolved?.isInStock ?? true;
  const maxQty = resolved?.maxQty ?? 10;

  const formattedRegular =
    regularPrice != null ? formatMoney(Number(regularPrice)) : null;
  const formattedSale = salePrice ? formatMoney(Number(salePrice)) : null;

  const qtyCap = Math.min(10, Math.max(1, maxQty || 0));
  const isLowStock = maxQty > 0 && maxQty <= 10;
  const isVeryLowStock = maxQty > 0 && maxQty <= 3;

  // Only towels, robes and pillowcases can be monogrammed; null hides the
  // prompt entirely rather than linking from a product that can't take one.
  const monogramKind = useMemo(() => resolveMonogramKind(product), [product]);

  const variantImage = useMemo(
    () => resolved?.variantOwnImage ?? product.images?.[0]?.src ?? null,
    [resolved, product.images],
  );

  return (
    <div className="flex flex-col">
      {categoryLabel ? (
        <span className="mb-2 text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
          {categoryLabel}
        </span>
      ) : null}

      <h1 className="font-heading text-2xl font-semibold leading-tight text-foreground md:text-3xl lg:text-4xl">
        {product.name}
      </h1>

      {product.short_description || product.description ? (
        <div
          className="prose prose-sm mt-3 max-w-none text-sm leading-relaxed text-muted-foreground md:text-base"
          dangerouslySetInnerHTML={{
            __html: product.short_description || product.description,
          }}
        />
      ) : null}

      {rating > 0 && reviewCount > 0 ? (
        <div className="mt-3 flex items-center gap-2">
          <StarRating rating={rating} />
          <span className="text-sm text-foreground">{rating.toFixed(1)}</span>
          <span className="text-sm text-muted-foreground">
            ({reviewCount} reviews)
          </span>
        </div>
      ) : null}

      <div className="mt-4 flex items-center gap-3">
        {onSale && formattedSale && formattedRegular ? (
          <>
            <span className="text-xl font-semibold text-foreground md:text-2xl">
              {formattedSale}
            </span>
            <span className="text-base text-muted-foreground line-through">
              {formattedRegular}
            </span>
            <span className="rounded-full bg-destructive/10 px-2.5 py-1 text-xs font-semibold text-destructive">
              On Sale
            </span>
          </>
        ) : formattedRegular ? (
          <span className="text-xl font-semibold text-foreground md:text-2xl">
            {formattedRegular}
          </span>
        ) : (
          <span className="text-xl font-semibold text-foreground md:text-2xl">
            Price unavailable
          </span>
        )}
      </div>

      <div className="mt-5">
        <VariantSelector product={product} onChange={handleVariantChange} />
      </div>

      {monogramKind ? (
        <div className="mt-5">
          <MonogramPdpPrompt kind={monogramKind} />
        </div>
      ) : null}

      {isInStock ? (
        <div className="mt-6 flex flex-col gap-4">
          <div>
            <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Quantity
            </span>
            <div className="flex items-center">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="flex h-10 w-10 items-center justify-center border border-border text-foreground transition-colors hover:bg-muted"
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="flex h-10 w-12 items-center justify-center border-y border-border bg-background text-sm font-medium text-foreground">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(qtyCap, q + 1))}
                className="flex h-10 w-10 items-center justify-center border border-border text-foreground transition-colors hover:bg-muted"
                aria-label="Increase quantity"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <AddToCartButton
              slug={product.slug}
              quantity={quantity}
              variantId={resolved?.activeVariation?.id as unknown as string}
              name={product.name}
              image={variantImage}
              unitPrice={Number(salePrice ?? regularPrice ?? 0)}
              maxQty={maxQty}
              description={product.short_description}
              disabled={quantity > qtyCap}
              size="lg"
              className="h-11! w-full max-w-xs rounded-xs! bg-primary text-primary-foreground hover:bg-primary/90"
              attributes={{
                ...(resolved?.effectiveColor
                  ? { Color: resolved.effectiveColor }
                  : {}),
              }}
            />
            <WishlistButton
              size="size-11"
              className="border border-border rounded-xs! bg-background"
              item={{
                id: product.id,
                slug: product.slug,
                name: product.name,
                regularPrice:
                  regularPrice != null ? String(regularPrice) : null,
                salePrice: salePrice != null ? String(salePrice) : null,
                onSale,
                image: variantImage,
                rating,
                reviews: reviewCount,
              }}
            />
          </div>

          {isVeryLowStock ? (
            <p className="text-xs text-destructive">
              Only {maxQty} left in stock — order soon
            </p>
          ) : isLowStock ? (
            <p className="text-xs text-muted-foreground">
              Low stock — {maxQty} remaining
            </p>
          ) : null}
        </div>
      ) : (
        <Button
          disabled
          className="mt-6 w-full rounded-xs! bg-muted text-muted-foreground"
        >
          Sold Out
        </Button>
      )}

      <div className="mt-8 grid grid-cols-3 gap-4 border-t border-border pt-6">
        <div className="flex items-center gap-2">
          <Truck className="h-5 w-5 shrink-0 text-muted-foreground" />
          <span className="text-[10px] leading-tight text-muted-foreground">
            Free Delivery
            <br />
            Lagos &amp; Abuja
          </span>
        </div>
        <div className="flex items-center gap-2">
          <RotateCcw className="h-5 w-5 shrink-0 text-muted-foreground" />
          <span className="text-[10px] leading-tight text-muted-foreground">
            14-Day
            <br />
            Easy Returns
          </span>
        </div>
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 shrink-0 text-muted-foreground" />
          <span className="text-[10px] leading-tight text-muted-foreground">
            1-Year
            <br />
            Warranty
          </span>
        </div>
      </div>
    </div>
  );
}
