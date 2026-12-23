"use client";

import Image from "next/image";
import Link from "next/link";
import type { ShopTheLookSectionV1 } from "@/config/types/pages/Home/home-sections.types";
import type { Product } from "@/features/Products/types/products";

export type LookItem = ShopTheLookSectionV1["items"][number] & {
  product: Product;
};

/** A photo with a dot on each product in it. */
export function LookPhoto({
  image,
  items,
  onActive,
  className,
}: {
  image: ShopTheLookSectionV1["image"];
  items: LookItem[];
  /** The product whose dot the shopper is on, or null. */
  onActive?: (slug: string | null) => void;
  /** Its height. */
  className: string;
}) {
  return (
    <div className={`@container-[size] relative overflow-hidden ${className}`}>
      {/* The photo keeps its own shape and is wide or tall enough to cover
          the box, so a dot placed on it stays on its product however the
          box crops it. */}
      <div
        className={
          image.ratio
            ? "absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/4"
            : "absolute inset-0"
        }
        style={
          image.ratio
            ? {
                aspectRatio: image.ratio,
                width: `max(100cqw, calc(100cqh * ${image.ratio}))`,
              }
            : undefined
        }
      >
        <Image
          src={image.src}
          alt={image.alt ?? ""}
          fill
          sizes="(min-width: 1024px) 60vw, 120vw"
          className="object-cover object-[50%_25%]"
        />
        {items.map(({ product, x, y }) =>
          typeof x === "number" && typeof y === "number" ? (
            <Link
              key={product.slug}
              href={`/products/${product.slug}`}
              aria-label={product.name}
              title={product.name}
              onMouseEnter={() => onActive?.(product.slug)}
              onMouseLeave={() => onActive?.(null)}
              onFocus={() => onActive?.(product.slug)}
              onBlur={() => onActive?.(null)}
              style={{ left: `${x}%`, top: `${y}%` }}
              className="absolute grid size-11 -translate-1/2 place-items-center rounded-full bg-background/35 transition-colors hover:bg-background/60 focus-visible:outline-2 focus-visible:outline-background dark:bg-foreground/35 dark:hover:bg-foreground/60 dark:focus-visible:outline-foreground"
            >
              <span className="size-4 rounded-full bg-background dark:bg-foreground" />
            </Link>
          ) : null,
        )}
      </div>
    </div>
  );
}
