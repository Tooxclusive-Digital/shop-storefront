"use client";

import Link from "next/link";
import Image from "next/image";
import type { ProductCardProps } from "@/themes/modave/product/ProductCard/product-card-hover-actions";
import type { Product } from "@/features/Products/types/products";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { useHasHover } from "@/shared/hooks/use-has-hover";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addRecentlyViewed } from "@/store/recentlyViewedSlice";
import { SaveButton } from "../../adire/product-page/save-button";
import { Colours } from "../../adire/product/colours";
import { comesIn, percentOff } from "../lib/product-words";
import { cardCorners, photoCorners, tagCorners } from "../lib/styles";
import { AddButton } from "./add-button";
import { Price } from "./price";
import { SampleTag } from "@/features/preview/sample-tag";

const tag = `absolute top-2 left-2 px-2 py-[3px] text-[14px] leading-tight font-bold ${tagCorners}`;

/**
 * Balogun's product card: the price first and heaviest, then the name,
 * the sizes and the colours. The plus puts it in the cart from any list.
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
  photoClassName = "aspect-5/6",
  boxed = false,
  sizes = "(min-width: 1280px) 16vw, (min-width: 1024px) 20vw, (min-width: 768px) 25vw, 50vw",
  priority = false,
}: ProductCardProps & {
  className?: string;
  photoClassName?: string;
  /** On a card of its own, for a coloured band. */
  boxed?: boolean;
  sizes?: string;
  /** For the first photos on a page: fetched before the rest. */
  priority?: boolean;
}) {
  const product = quickViewProduct as Product | undefined;
  const href = slug ? `/products/${slug}` : "#";
  const dispatch = useAppDispatch();
  const hasHover = useHasHover();
  const { canSee } = useCanSeePrice();
  const context = useAppSelector(
    (s) => s.runtimeConfig.ui.product.productDetails?.context,
  );

  const soldOut = inStock === false;
  const second = hoverImageSrc ?? product?.images?.[1]?.src;
  const off = canSee ? percentOff({ onSale, regularPrice, salePrice }) : null;
  const comes = comesIn(product);
  const mayAdd = canSee && (context ?? "CART") === "CART" && !soldOut && slug;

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
      className={`group relative w-full min-w-0 text-[15px] text-foreground ${
        boxed
          ? `h-full bg-background p-2 pb-3.5 lg:p-2.5 lg:pb-4 ${cardCorners}`
          : ""
      } ${className}`}
    >
      <div
        className={`relative overflow-hidden bg-secondary ${photoCorners} ${photoClassName}`}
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
          <span className={`${tag} bg-background text-foreground`}>
            Sold out
          </span>
        ) : off ? (
          <span className={`${tag} bg-accent text-accent-foreground`}>
            {off}
          </span>
        ) : null}

        <SampleTag of={product} />
        {hasHover ? (
          <span className="absolute top-2 right-2 opacity-0 transition-opacity group-focus-within:opacity-100 group-hover:opacity-100 has-[[aria-pressed=true]]:opacity-100 motion-reduce:transition-none">
            <SaveButton
              round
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
          </span>
        ) : null}

        {mayAdd ? <AddButton slug={slug} name={name} /> : null}
      </div>

      <div className="px-0.5 pt-2.5">
        <Price
          regularPrice={regularPrice}
          salePrice={salePrice}
          onSale={onSale}
          priceHtml={priceHtml}
        />
        <h3 className="mt-[3px] leading-[1.35] font-medium text-pretty">
          <Link
            href={href}
            onClick={markViewed}
            className="underline-offset-[3px] hover:underline"
          >
            {name}
          </Link>
        </h3>
        {boxed ? null : (
          <>
            {comes ? (
              <p className="text-[14px] text-muted-foreground">{comes}</p>
            ) : null}
            <Colours product={product} className="text-[14px]" byName />
          </>
        )}
      </div>
    </article>
  );
}
