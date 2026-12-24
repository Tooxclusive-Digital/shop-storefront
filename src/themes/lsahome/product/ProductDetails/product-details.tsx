"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { Minus, Plus, Star } from "lucide-react";
import { Link as ScrollLink } from "react-scroll";
import type { Product } from "@/features/Products/types/products";
import type { GuideEntryV1 } from "@/config/types/pages/Guides/guides.types";
import { RichText } from "@/shared/ui/rich-text";
import { Share } from "@/shared/ui/share";
import {
  AddToCartButton,
  type AddToCartButtonProps,
} from "@/features/cart/add-to-cart-button";
import { useDisplayMoney } from "@/features/display-currency/hooks/use-display-money";
import { HelpMeChoose } from "@/features/chat/ui/help-me-choose";
import { isColourOption, optionLabel } from "@/features/Products/lib/variant-options";
import { getCategoryHref } from "@/shared/utils/getCategoryHref";
import { isProductInStock } from "@/shared/utils/product-stock";
import { wholeAmounts } from "@/shared/utils/format-money";
import { cn } from "@/lib/utils";
import { SizeGuideModal } from "../../guides/size-guide-modal";
import { MonogramPdpPrompt } from "../../monogram/monogram-pdp-prompt";
import { resolveMonogramKind } from "../../monogram/monogram-eligibility";
import { button } from "../../home/bed/styles";
import { useCompareToggle } from "../ProductCompare/use-compare";
import { isRich, linesOf } from "../facts/lines";
import { sizeOptionOf, sizesOf } from "../facts/measure";
import { BoughtLabel } from "./bought-label";
import {
  ChoicePicker,
  ColourPicker,
  SizePicker,
  usePickedHex,
} from "./option-pickers";
import {
  CompareCheck,
  SaveButton,
  quietAction,
  useSaved,
} from "./pdp-action-buttons";
import { ProductTabs } from "./product-tabs";
import { ScentFacts } from "./scent-facts";
import { stockLine } from "./stock-line";
import type { ProductVariant } from "./use-product-variant";

/** The shop's own words: two lines of them, and the rest when asked. */
function Description({ html }: { html: string }) {
  const text = useMemo(() => linesOf(html).join(" "), [html]);
  const [open, setOpen] = useState(false);
  const [cut, setCut] = useState(false);
  const measure = useCallback((el: HTMLParagraphElement | null) => {
    if (!el) return;
    const watch = new ResizeObserver(() =>
      setCut(el.scrollHeight > el.clientHeight + 1),
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  const more = "cursor-pointer font-semibold text-foreground underline decoration-1 underline-offset-4 hover:decoration-2";
  return (
    <div className="relative mt-2.5 max-w-140 text-[15px] leading-normal text-muted-foreground">
      {open ? (
        isRich(html) ? (
          <RichText html={html} size="sm" />
        ) : (
          <p>{text}</p>
        )
      ) : (
        <p ref={measure} className="line-clamp-2">
          {text}
        </p>
      )}
      {open ? (
        <button
          type="button"
          aria-expanded
          onClick={() => setOpen(false)}
          className={cn(more, "mt-1")}
        >
          Show less
        </button>
      ) : cut ? (
        // Over the end of the second line, so it takes no line of its own.
        <button
          type="button"
          aria-expanded={false}
          onClick={() => setOpen(true)}
          className={cn(
            more,
            "absolute right-0 bottom-0 bg-linear-to-r from-transparent to-background to-[2.25rem] pl-11 after:absolute after:-inset-x-2 after:-inset-y-3 after:content-['']",
          )}
        >
          Read more
        </button>
      ) : null}
    </div>
  );
}

/** Rated, and by how many. Goes down to the reviews themselves. */
export function RatingLink({
  rating,
  count,
  inFull = false,
}: {
  rating: number;
  count: number;
  /** "5.0 from 2 reviews", rather than the count alone. */
  inFull?: boolean;
}) {
  return (
    <ScrollLink
      to="reviews-section"
      offset={-76}
      href="#reviews-section"
      className="inline-flex min-h-11 cursor-pointer items-center gap-2 underline-offset-4 hover:underline"
      aria-label={`Rated ${rating.toFixed(1)} out of 5 from ${count} ${count === 1 ? "review" : "reviews"}. Read them`}
    >
      <Stars rating={rating} />
      <span>
        {inFull ? `${rating.toFixed(1)} from ` : ""}
        {count} {count === 1 ? "review" : "reviews"}
      </span>
    </ScrollLink>
  );
}

export function Stars({
  rating,
  className = "size-4.5",
}: {
  rating: number;
  className?: string;
}) {
  return (
    <span aria-hidden className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          className={cn(
            className,
            "text-[#C2923A]",
            s <= Math.round(rating) ? "fill-current" : "fill-current opacity-25",
          )}
          strokeWidth={0}
        />
      ))}
    </span>
  );
}

export function QuantityStepper({
  quantity,
  max,
  onChange,
}: {
  quantity: number;
  max: number;
  onChange: (quantity: number) => void;
}) {
  const step =
    "grid h-full w-11 cursor-pointer place-items-center disabled:cursor-not-allowed disabled:opacity-35";
  return (
    <div className="flex h-12 shrink-0 items-center rounded-xs border-[1.5px] border-current">
      <button
        type="button"
        aria-label="One fewer"
        disabled={quantity <= 1}
        onClick={() => onChange(quantity - 1)}
        className={step}
      >
        <Minus className="size-4.5" />
      </button>
      <span
        aria-live="polite"
        aria-label={`Quantity ${quantity}`}
        className="min-w-6 text-center font-semibold tabular-nums"
      >
        {quantity}
      </span>
      <button
        type="button"
        aria-label="One more"
        disabled={quantity >= max}
        onClick={() => onChange(quantity + 1)}
        className={step}
      >
        <Plus className="size-4.5" />
      </button>
    </div>
  );
}

/** What the bag button, the bar on phones and the price line agree on. */
export function useBuyBox(product: Product, variant: ProductVariant) {
  const money = useDisplayMoney();
  const priceOf = (price: number | string) => wholeAmounts(money(Number(price)));
  const [wanted, setQuantity] = useState(1);

  const { regularPrice, salePrice, onSale, maxQty, isInStock, isUnavailable } =
    variant;
  // Picking a size with fewer left lowers the number, not the choice.
  const quantity = Math.min(wanted, Math.max(1, maxQty));
  const regular = regularPrice != null ? priceOf(regularPrice) : null;
  const sale = onSale && salePrice != null ? priceOf(salePrice) : null;
  const image = variant.image ?? product.images?.[0]?.src ?? null;

  const cartButton: AddToCartButtonProps = {
    slug: product.slug,
    quantity,
    variantId: variant.variation ? String(variant.variation.id) : undefined,
    name: product.name,
    image,
    unitPrice: Number((onSale ? salePrice : null) ?? regularPrice ?? 0),
    maxQty: maxQty || null,
    description: product.short_description,
    disabled: isUnavailable || !isInStock,
    label: isUnavailable
      ? "Unavailable"
      : isInStock
        ? "Add to cart"
        : "Sold out",
    attributes: variant.attributes,
  };

  return {
    quantity,
    setQuantity,
    /** What it costs now, and what it cost before a sale. */
    price: sale ?? regular,
    before: sale ? regular : null,
    priceOf,
    image,
    cartButton,
    /** "King · White": the options picked, for the bar on phones. */
    label: Object.values(variant.attributes).join(" · "),
    wishlistItem: {
      id: product.id,
      slug: product.slug,
      name: product.name,
      regularPrice: regularPrice != null ? String(regularPrice) : null,
      salePrice: salePrice != null ? String(salePrice) : null,
      onSale,
      image,
      rating: Number(product.average_rating ?? 0),
      reviews: product.rating_count ?? 0,
    },
  };
}

interface ProductDetailsProps {
  product: Product;
  variant: ProductVariant;
  buy: ReturnType<typeof useBuyBox>;
  /** Where the button sits, for the bar that stands in for it on phones. */
  buyRow: React.RefObject<HTMLDivElement | null>;
  category?: Product["categories"][number];
  /** Resolved server-side from the guides config; omitted when no guide
   *  targets this product's category. */
  productGuide?: GuideEntryV1 | null;
  /** Off when the store has switched its monogram service off
   *  (pages.monogram.enabled = false), so the prompt can't link to a
   *  page that 404s. */
  monogramEnabled?: boolean;
  /** Off when the store hasn't turned on the Reviews plugin. */
  reviewsEnabled?: boolean;
  /** Others of the same kind, offered when this one can't be bought. */
  alike: Product[];
  /** The three tabs sit in the panel, or in a band of their own below. */
  showTabs: boolean;
  hideSpecs?: boolean;
  className?: string;
}

/**
 * What a product is, what it costs and how to buy it, always in the same
 * order, and short enough above the button that a laptop shows it without
 * scrolling. Whatever isn't needed to buy comes after it. Only the middle
 * follows the product: sizes drawn to scale where the shop measured them,
 * buttons where it didn't, what a candle smells of, or nothing at all.
 */
export function ProductDetails({
  product,
  variant,
  buy,
  buyRow,
  category,
  productGuide,
  monogramEnabled = true,
  reviewsEnabled = true,
  alike,
  showTabs,
  hideSpecs,
  className,
}: ProductDetailsProps) {
  const hex = usePickedHex(variant);
  const saved = useSaved(product.id);
  const [sharing, setSharing] = useState(false);

  const sizes = useMemo(() => sizesOf(product), [product]);
  const sizeOption = useMemo(() => sizeOptionOf(product), [product]);
  const stock = stockLine(product, variant, sizes);

  const rating = Number(product.average_rating ?? 0);
  const reviewCount = product.rating_count ?? 0;
  const rated = reviewsEnabled && rating > 0 && reviewCount > 0;

  // Only towels, robes and pillowcases can be monogrammed; null hides the
  // prompt rather than linking from a product that can't take one.
  const monogramKind = useMemo(
    () => (monogramEnabled ? resolveMonogramKind(product) : null),
    [monogramEnabled, product],
  );

  const compare = useCompareToggle({
    id: product.id,
    slug: product.slug,
    name: product.name,
    image: buy.image,
    categories: product.categories,
  });

  const soldOut = !variant.isInStock;
  const gone = soldOut && !isProductInStock(product);
  const instead = gone ? alike.filter((p) => isProductInStock(p)).slice(0, 2) : [];

  return (
    <div className={cn("min-w-0", className)}>
      <div className="flex min-h-9 flex-wrap items-center gap-x-4 gap-y-1">
        {category ? (
          <Link
            href={getCategoryHref(category)}
            className="inline-flex min-h-9 items-center text-[15px] underline decoration-1 underline-offset-4 hover:decoration-2"
          >
            {category.name}
          </Link>
        ) : null}
        <BoughtLabel count={product.bought_by} small />
      </div>
      <h1 className="mt-1 font-heading text-[clamp(30px,2.9vw,42px)] leading-[1.05] font-semibold tracking-[-0.01em] text-balance lining-nums">
        {product.name}
      </h1>

      <div className="mt-1.5 flex flex-wrap items-baseline gap-x-3.5">
        <span className="text-2xl leading-[1.3] font-bold tracking-[-0.02em]">
          {buy.price ?? "Price unavailable"}
        </span>
        {buy.before ? (
          <s className="text-muted-foreground">
            <span className="sr-only">Was </span>
            {buy.before}
          </s>
        ) : null}
        <span
          aria-live="polite"
          className={cn(
            "text-[15px] font-semibold",
            stock.few && "text-orange-700",
          )}
        >
          {stock.text}
        </span>
        {rated ? <RatingLink rating={rating} count={reviewCount} /> : null}
      </div>

      {product.description ? <Description html={product.description} /> : null}

      <div className="mt-4 space-y-4 empty:hidden">
        <ColourPicker product={product} variant={variant} />
        <SizePicker
          product={product}
          variant={variant}
          sizes={sizes}
          hex={hex}
          priceOf={buy.priceOf}
        />
        {variant.options
          .filter((o) => o !== variant.colourOption && o.name !== sizeOption?.name)
          .map((o) => (
            <div key={o.name}>
              <p className="font-semibold">
                {optionLabel(o.name)}:{" "}
                <span className="font-normal text-muted-foreground">
                  {variant.picks[o.name]}
                </span>
              </p>
              {o.options.length > 1 || isColourOption(o.name) ? (
                <ChoicePicker
                  product={product}
                  variant={variant}
                  name={o.name}
                  values={o.options}
                />
              ) : null}
            </div>
          ))}
        <ScentFacts
          product={product}
          size={sizeOption ? variant.picks[sizeOption.name] : null}
        />
      </div>

      <div ref={buyRow} className="mt-5 flex gap-2.5 sm:gap-3">
        {soldOut ? null : (
          <QuantityStepper
            quantity={buy.quantity}
            max={variant.maxQty}
            onChange={buy.setQuantity}
          />
        )}
        <AddToCartButton
          {...buy.cartButton}
          size="lg"
          className={cn(
            button,
            "h-12! min-h-12! min-w-0 flex-1 px-2! text-base! disabled:bg-foreground/10! disabled:text-muted-foreground! disabled:opacity-100!",
          )}
        />
        <SaveButton item={buy.wishlistItem} />
      </div>

      {instead.length ? (
        <p className="mt-3.5">
          In stock now:{" "}
          {instead.map((p, i) => (
            <span key={p.id}>
              {i ? " and " : ""}
              <Link
                href={`/products/${p.slug}`}
                className="font-semibold underline decoration-1 underline-offset-4 hover:decoration-2"
              >
                {p.name}
              </Link>
            </span>
          ))}
        </p>
      ) : null}

      <div className="mt-1.5 flex flex-wrap items-center gap-x-6 gap-y-0.5 text-[15px]">
        {product.categories?.length ? (
          <CompareCheck
            compared={compare.compared}
            alike={compare.alike}
            onToggle={compare.toggle}
            onApproach={compare.prepare}
          />
        ) : null}
        {saved ? (
          <Link href="/wishlist" className={quietAction}>
            See your wishlist
          </Link>
        ) : null}
        {/* Opens over the page, so the shopper keeps their place. The
            guide's own page stays for the search traffic it carries. */}
        {productGuide && sizes.length ? (
          <SizeGuideModal entry={productGuide}>
            <button type="button" className={quietAction}>
              Size guide
            </button>
          </SizeGuideModal>
        ) : null}
        {/* Opens the store's chat about this product, when the assistant
            is live on the website. */}
        <HelpMeChoose
          productSlug={product.slug}
          productName={product.name}
          className="min-h-11 cursor-pointer text-[15px]! font-semibold! underline decoration-1 underline-offset-[5px]!"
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

      {/* A monogram is an extra on something being bought, so it isn't
          offered on what can't be. */}
      {monogramKind && !soldOut ? (
        <div className="mt-3">
          <MonogramPdpPrompt kind={monogramKind} />
        </div>
      ) : null}

      {showTabs ? (
        <ProductTabs product={product} hideSpecs={hideSpecs} className="mt-5" />
      ) : null}
    </div>
  );
}
