"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import type { ProductCardProps } from "@/themes/modave/product/ProductCard/product-card-hover-actions";
import type { Product } from "@/features/Products/types/products";
import {
  isColourOption,
  pickableOptions,
} from "@/features/Products/lib/variant-options";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { useHasHover } from "@/shared/hooks/use-has-hover";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addRecentlyViewed } from "@/store/recentlyViewedSlice";
import { ProductPrice } from "./product-price";
import { QuickAdd, canQuickAdd } from "./quick-add";

const WishlistButton = dynamic(
  () =>
    import("@/features/Products/ui/ProductInfo/wishlist-button").then(
      (m) => m.WishlistButton,
    ),
  { ssr: false },
);

/** The product's colours: dots where the shop has set them, else a count. */
function Colours({ product }: { product?: Product }) {
  const colour = pickableOptions(product?.attributes).find((a) =>
    isColourOption(a.name),
  );
  if (!colour || colour.options.length < 2) return null;

  const swatches = colour.optionSwatches ?? [];
  if (swatches.length < colour.options.length) {
    return (
      <p className="mt-1 text-[15px] text-muted-foreground">
        {colour.options.length} colours
      </p>
    );
  }
  return (
    <ul
      className="mt-2 flex flex-wrap gap-1.5"
      aria-label={`${swatches.length} colours`}
    >
      {swatches.slice(0, 8).map((s) => (
        <li
          key={s.value}
          title={s.value}
          className="size-3.5 rounded-full ring-1 ring-foreground/25 ring-inset"
          style={{ backgroundColor: s.hex }}
        >
          <span className="sr-only">{s.value}</span>
        </li>
      ))}
    </ul>
  );
}

/**
 * Adire's product card: the photo, then the name, price and colours under
 * it. With a mouse, hovering offers the sizes to add; on a phone the whole
 * card opens the product.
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
  className = "",
  photoClassName = "aspect-4/5",
  captionClassName,
  sizes = "(min-width: 1024px) 25vw, (min-width: 768px) 33vw, 50vw",
  priority = false,
}: ProductCardProps & {
  className?: string;
  /** The photo's shape, when it has to line up with something beside it. */
  photoClassName?: string;
  captionClassName?: string;
  sizes?: string;
  /** For the first photo on a page: fetched before the rest. */
  priority?: boolean;
}) {
  const product = quickViewProduct as Product | undefined;
  const href = slug ? `/products/${slug}` : "#";
  const dispatch = useAppDispatch();
  const hasHover = useHasHover();
  const { canSee } = useCanSeePrice();
  const ui = useAppSelector((s) => s.runtimeConfig.ui.product);

  const soldOut = inStock === false;
  const second = hoverImageSrc ?? product?.images?.[1]?.src;
  const sells = (ui.productDetails?.context ?? "CART") === "CART";
  const mayAdd = hasHover && canSee && sells && !soldOut && !!slug;

  // Not every list says what sizes a product comes in, or that it is a
  // bundle, so the first hover asks before offering to add anything.
  const [near, setNear] = useState(false);
  const listed = product?.variations?.length ? product : undefined;
  const { data: fetched } = useQuery<Product>({
    queryKey: ["adire-card-product", slug],
    queryFn: async () => {
      const res = await fetch(`/api/products/${encodeURIComponent(slug!)}`);
      if (!res.ok) throw new Error("Unable to load this product");
      return res.json();
    },
    enabled: mayAdd && near && !listed,
    staleTime: 5 * 60 * 1000,
  });
  const known = listed ?? fetched;
  const quickAdd = mayAdd && canQuickAdd(known);

  const markViewed = () =>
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

  return (
    <article
      className={`group relative flex w-full min-w-0 flex-col ${className}`}
      onMouseEnter={() => setNear(true)}
      onFocus={() => setNear(true)}
    >
      <div
        className={`relative overflow-hidden bg-secondary ${photoClassName}`}
      >
        <Link
          href={href}
          onClick={markViewed}
          tabIndex={-1}
          aria-hidden
          className="absolute inset-0"
        >
          <Image
            src={imageSrc || PRODUCT_IMAGE_PLACEHOLDER}
            alt=""
            fill
            sizes={sizes}
            priority={priority}
            className="object-cover"
          />
          {second && hasHover ? (
            <Image
              src={second}
              alt=""
              fill
              sizes={sizes}
              className="object-cover opacity-0 transition-opacity duration-300 group-hover:opacity-100 motion-reduce:transition-none"
            />
          ) : null}
        </Link>

        {soldOut ? (
          <span className="absolute top-3 left-3 rounded-[var(--radius)] bg-background px-2.5 py-1 text-[15px] text-foreground">
            Sold out
          </span>
        ) : null}

        {ui.showWishlistButton ? (
          <WishlistButton
            size="size-10"
            className="absolute top-2 right-2 bg-background/90 hover:bg-background touch:opacity-100 lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100"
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

        {quickAdd && known ? (
          <div className="pointer-events-none absolute inset-x-3 bottom-3 translate-y-2 opacity-0 transition duration-200 group-focus-within:pointer-events-auto group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:pointer-events-auto group-hover:translate-y-0 group-hover:opacity-100 motion-reduce:transition-none">
            <QuickAdd product={known} />
          </div>
        ) : null}
      </div>

      <div className={captionClassName}>
        <h3 className="mt-3 text-pretty text-[16px] leading-[1.35] font-medium lg:mt-3.5 lg:text-[17px]">
          <Link
            href={href}
            onClick={markViewed}
            className="underline-offset-4 hover:underline"
          >
            {name}
          </Link>
        </h3>
        <p className="mt-0.5 text-[16px] lg:text-[17px]">
          <ProductPrice
            regularPrice={regularPrice}
            salePrice={salePrice}
            onSale={onSale}
            priceHtml={priceHtml}
          />
        </p>
        <Colours product={product} />
      </div>
    </article>
  );
}
