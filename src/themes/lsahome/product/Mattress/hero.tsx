"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import type { Product } from "@/features/Products/types/products";
import type { MattressPageV1 } from "@/config/types/pages/Product/mattress-page.types";
import { AddToCartButton } from "@/features/cart/add-to-cart-button";
import { HelpMeChoose } from "@/features/chat/ui/help-me-choose";
import { useCanSeePrice } from "@/shared/hooks/use-can-see-price";
import { Share } from "@/shared/ui/share";
import { cn } from "@/lib/utils";
import { button } from "../../home/bed/styles";
import { BoughtLabel } from "../ProductDetails/bought-label";
import { SaveButton, quietAction } from "../ProductDetails/pdp-action-buttons";
import {
  QuantityStepper,
  RatingLink,
  type useBuyBox,
} from "../ProductDetails/product-details";
import { StickyAddToCart } from "../ProductDetails/sticky-add-to-cart";
import type { ProductVariant } from "../ProductDetails/use-product-variant";
import { sizeStock, type MattressSize } from "./mattress-sizes";

/** A bed from above, drawn to scale with the others beside it. */
function BedButton({
  size,
  picked,
  onPick,
}: {
  size: MattressSize;
  picked: boolean;
  onPick: () => void;
}) {
  const cm = (n: number) => `calc(var(--cm) * ${n})`;
  const pillow =
    "h-[24%] min-w-0 flex-1 rounded-[2px] border-[1.4px] border-current";
  return (
    <button
      type="button"
      aria-pressed={picked}
      aria-label={[
        size.name,
        size.width ? `${size.width} by ${size.length} cm` : null,
        size.inStock ? null : "sold out",
      ]
        .filter(Boolean)
        .join(", ")}
      onClick={onPick}
      className="flex min-w-11 cursor-pointer flex-col items-center"
    >
      <span
        className={cn(
          "flex justify-center gap-[2px] rounded-[4px] border-[1.5px] border-(--ink) p-[3px] text-(--ink) transition-colors",
          !size.inStock && !picked && "border-dashed",
          picked && "border-(--full) bg-(--full) text-(--on-full)",
        )}
        style={{ width: cm(size.width ?? 150), height: cm(size.length ?? 190) }}
      >
        <i className={pillow} />
        {(size.width ?? 150) > 115 ? <i className={pillow} /> : null}
      </span>
      <b
        className={cn(
          "mt-2 text-[12.5px] leading-[1.35] font-semibold whitespace-nowrap lg:text-[14.5px]",
          picked && "underline decoration-[1.5px] underline-offset-4",
        )}
      >
        {size.name}
      </b>
      <small className="text-[11.5px] whitespace-nowrap opacity-80 lg:text-[12.5px]">
        {size.inStock ? (size.feet ? `${size.feet} ft` : "In stock") : "Sold out"}
      </small>
    </button>
  );
}

/** What the mattress is, in the size being looked at, and how to buy it. */
export function MattressHero({
  product,
  page,
  variant,
  buy,
  sizes,
  size,
  onSize,
  rated,
  links,
}: {
  product: Product;
  page: MattressPageV1;
  variant: ProductVariant;
  buy: ReturnType<typeof useBuyBox>;
  sizes: MattressSize[];
  size: MattressSize | null;
  onSize: (size: MattressSize) => void;
  rated: boolean;
  /** Down the page: the stores, the sizes, the other mattress. */
  links: { href: string; label: string }[];
}) {
  const dark = page.look === "dark";
  const { canSee } = useCanSeePrice();
  const [sharing, setSharing] = useState(false);
  const cartRowRef = useRef<HTMLDivElement>(null);
  // Two rows read as beds in a showroom; one long wrap reads as a list.
  const rows =
    sizes.length > 6
      ? [
          sizes.slice(0, Math.ceil(sizes.length / 2)),
          sizes.slice(Math.ceil(sizes.length / 2)),
        ]
      : [sizes];

  return (
    <section
      style={
        {
          "--ink": dark ? "#fff" : "var(--foreground)",
          "--full": dark ? "var(--tape)" : "var(--foreground)",
          "--on-full": dark ? "var(--foreground)" : "#fff",
        } as React.CSSProperties
      }
      className={cn(
        "relative isolate overflow-hidden [--cm:0.185px] md:grid md:[--cm:0.25px]",
        dark
          ? "bg-primary text-primary-foreground md:grid-cols-[minmax(0,1fr)_minmax(0,1.04fr)]"
          : "bg-(--sand) md:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] md:gap-[clamp(20px,3vw,48px)] md:px-(--pad)",
      )}
    >
      {dark ? null : (
        <div
          aria-hidden
          // The brand's contour lines, in clay on sand.
          className="absolute inset-0 -z-10 bg-(--tape) opacity-35 mask-[url(/images/lsahome/contour-lines.svg)] mask-cover mask-center"
        />
      )}

      <div
        className={cn(
          "relative md:order-last",
          dark
            ? "min-h-[92vw] md:min-h-[clamp(560px,56vw,860px)]"
            : "flex h-[78vw] items-end justify-center max-md:mt-5 md:h-[clamp(560px,54vw,820px)] md:self-end",
        )}
      >
        <Image
          src={page.hero.src}
          alt={page.hero.alt ?? product.name}
          fill
          priority
          sizes="(min-width: 768px) 52vw, 100vw"
          className={
            dark
              ? "object-cover object-[46%_38%]"
              : "object-contain object-bottom px-4 md:px-0 md:pt-[6%]"
          }
        />
      </div>

      <div
        className={cn(
          "self-center max-md:px-5 max-md:pt-6 max-md:pb-9 md:py-[clamp(28px,3.6vw,56px)]",
          dark && "md:pr-[clamp(24px,3.6vw,56px)] md:pl-(--pad)",
        )}
      >
        <h1 className="font-heading text-[clamp(44px,5vw,78px)] leading-[.95] font-semibold tracking-[-0.015em] text-balance lining-nums">
          {product.name}
        </h1>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2">
          <BoughtLabel
            count={product.bought_by}
            tone={dark ? "clay" : "green"}
          />
          {rated ? (
            <RatingLink
              rating={Number(product.average_rating)}
              count={product.rating_count ?? 0}
              inFull
            />
          ) : null}
        </div>
        {page.text ? (
          <p className="mt-4 max-w-125 text-[clamp(16px,1.25vw,18px)]">
            {page.text}
          </p>
        ) : null}

        {sizes.length ? (
          <div
            role="group"
            aria-label="Choose a size"
            className="mt-6.5 space-y-4"
          >
            {rows.map((row, i) => (
              <div
                key={i}
                className="flex items-end justify-between gap-[3px] sm:justify-start sm:gap-[clamp(8px,1.25vw,20px)]"
              >
                {row.map((s) => (
                  <BedButton
                    key={s.value}
                    size={s}
                    picked={s.value === size?.value}
                    onPick={() => onSize(s)}
                  />
                ))}
              </div>
            ))}
          </div>
        ) : null}

        <div className="mt-6.5 flex flex-wrap items-baseline gap-x-4.5 gap-y-1">
          {canSee ? (
            <p className="text-[34px] leading-[1.1] font-bold tracking-[-0.025em] md:text-[40px]">
              {buy.price ?? "Price unavailable"}
              {buy.before ? (
                <s className="ml-3 text-lg font-normal opacity-75">
                  <span className="sr-only">Was </span>
                  {buy.before}
                </s>
              ) : null}
            </p>
          ) : null}
          {size ? (
            <p>
              {size.name}
              {size.width ? `, ${size.width} by ${size.length} cm` : ""}
            </p>
          ) : null}
        </div>
        <p aria-live="polite" className="mt-1.5 min-h-6.5 font-semibold">
          {size
            ? sizeStock(size, sizes)
            : variant.isInStock
              ? "In stock"
              : "Sold out"}
        </p>

        <div ref={cartRowRef} className="mt-5 flex gap-2.5">
          {variant.isInStock ? (
            <QuantityStepper
              quantity={buy.quantity}
              max={variant.maxQty}
              onChange={buy.setQuantity}
            />
          ) : null}
          <AddToCartButton
            {...buy.cartButton}
            size="lg"
            className={cn(
              button,
              "h-14! min-w-0 flex-1 px-4! text-base! sm:max-w-65",
              dark
                ? "bg-(--sand)! text-foreground! hover:bg-[#DDC1B2]! disabled:bg-white/20! disabled:text-white! disabled:opacity-100!"
                : "disabled:bg-foreground/10! disabled:text-muted-foreground! disabled:opacity-100!",
            )}
          />
          <SaveButton item={buy.wishlistItem} />
        </div>

        <div className="mt-2.5 flex flex-wrap gap-x-6">
          {links.map((l) => (
            <a key={l.href} href={l.href} className={quietAction}>
              {l.label}
            </a>
          ))}
          <HelpMeChoose
            productSlug={product.slug}
            productName={product.name}
            className="min-h-11 cursor-pointer text-base! font-semibold! text-current! underline decoration-1 underline-offset-[5px]!"
          />
          <button
            type="button"
            aria-expanded={sharing}
            onClick={() => setSharing((s) => !s)}
            className={quietAction}
          >
            Share
          </button>
        </div>
        {sharing ? (
          <Share
            label={null}
            title={product.name}
            text={`Take a look at the ${product.name} from LSA Home.`}
            image={buy.image}
            className="mt-3"
          />
        ) : null}
      </div>

      <StickyAddToCart
        anchorRef={cartRowRef}
        image={buy.image}
        variantLabel={buy.label}
        price={buy.price}
        compareAtPrice={buy.before}
        cartButton={buy.cartButton}
      />
    </section>
  );
}
