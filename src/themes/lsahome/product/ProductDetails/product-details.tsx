"use client";

import { BoughtBy } from "@/features/reviews/ui/bought-by";
import { useCallback, useMemo, useRef, useState } from "react";
import { Minus, Plus, Star } from "lucide-react";
import { Link as ScrollLink } from "react-scroll";
import type { Product } from "@/features/Products/types/products";
import type { GuideEntryV1 } from "@/config/types/pages/Guides/guides.types";
import { ClampedDescription } from "@/features/Products/ui/ProductIntro/clamped-description";
import { Share } from "@/shared/ui/share";
import {
  AddToCartButton,
  type AddToCartButtonProps,
} from "@/features/cart/add-to-cart-button";
import { useMoney } from "@/shared/hooks/use-money";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import {
  toggleCompare,
  selectCompareItems,
  MAX_COMPARE_ITEMS,
} from "@/store/compareSlice";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { isProductInStock } from "@/shared/utils/product-stock";
import { cn } from "@/lib/utils";
import { VariantSelector, type ResolvedVariant } from "./variant-selector";
import { SizeGuideModal } from "../../guides/size-guide-modal";
import {
  WishlistAction,
  CompareAction,
  SizeGuideAction,
} from "./pdp-action-buttons";
import { MonogramPdpPrompt } from "../../monogram/monogram-pdp-prompt";
import { resolveMonogramKind } from "../../monogram/monogram-eligibility";
import { StickyAddToCart } from "./sticky-add-to-cart";
import { HelpMeChoose } from "@/features/chat/ui/help-me-choose";
import { isColourOption } from "@/features/Products/lib/variant-options";

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          // yellow-400, matching the shared Rating component and the
          // write-review dialog. fill-primary was lsahome's dark green,
          // which does not read as a star rating at all.
          className={`h-3.5 w-3.5 ${
            s <= Math.round(rating)
              ? "fill-yellow-400 text-yellow-400"
              : "fill-yellow-400/15 text-yellow-400/40"
          }`}
        />
      ))}
    </div>
  );
}

interface ProductDetailsProps {
  product: Product;
  categoryLabel?: string;
  /** Resolved server-side from the guides config; omitted when no guide
   *  targets this product's category. */
  productGuide?: GuideEntryV1 | null;
  /** Off when the store has switched its monogram service off
   *  (pages.monogram.enabled = false), so the prompt can't link to a
   *  page that 404s. */
  monogramEnabled?: boolean;
  /** The page shows the category, name and description above the photos
   *  while stacked (below lg). The panel then leaves them out at those
   *  widths and leads with the options, straight under the photos. */
  mobileIntroAbove?: boolean;
  onActiveVariantImageChange?: (src: string | null) => void;
  /** The selected colour's value ("Navy"), so the gallery can show that
   *  colour's own photos when the merchant has tagged any. */
  onActiveColourChange?: (value: string | null) => void;
}

/** lsahome's own product-details panel — category eyebrow, name, rating,
 * price, stock-urgency banner, variant selector, quantity + add-to-cart,
 * wishlist, and trust signals. No visual inheritance from modave's
 * ProductDetails/ProductDetailsCartOne. */
export function ProductDetails({
  product,
  categoryLabel,
  productGuide,
  monogramEnabled = true,
  mobileIntroAbove = false,
  onActiveVariantImageChange,
  onActiveColourChange,
}: ProductDetailsProps) {
  const formatMoney = useMoney();
  const [quantity, setQuantity] = useState(1);
  const [resolved, setResolved] = useState<ResolvedVariant | null>(null);

  const handleVariantChange = (next: ResolvedVariant) => {
    setResolved(next);
    // The gallery shows the selected colour's own photos from the first
    // view, the colour the page opens on included, not every photo until
    // the shopper clicks it again. A variant's own photo only takes over
    // once the shopper picks something, so landing starts on that
    // colour's first photo rather than jumping to whichever size happens
    // to be listed first.
    onActiveVariantImageChange?.(next.touched ? next.variantOwnImage : null);
    onActiveColourChange?.(next.effectiveColor);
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
  // `resolved` is null until VariantSelector reports back on the client,
  // so defaulting to `true` made every product render as in stock during
  // SSR — a sold-out item served the full buy box until hydration. Fall
  // back to the product's own stock fields instead.
  const isInStock = resolved?.isInStock ?? isProductInStock(product);
  const maxQty = resolved?.maxQty ?? 10;

  const formattedRegular =
    regularPrice != null ? formatMoney(Number(regularPrice)) : null;
  const formattedSale = salePrice ? formatMoney(Number(salePrice)) : null;

  const qtyCap = Math.min(10, Math.max(1, maxQty || 0));
  const isLowStock = maxQty > 0 && maxQty <= 10;
  const isVeryLowStock = maxQty > 0 && maxQty <= 3;

  // Only towels, robes and pillowcases can be monogrammed; null hides the
  // prompt entirely rather than linking from a product that can't take one.
  const monogramKind = useMemo(
    () => (monogramEnabled ? resolveMonogramKind(product) : null),
    [monogramEnabled, product],
  );

  const variantImage = useMemo(
    () => resolved?.variantOwnImage ?? product.images?.[0]?.src ?? null,
    [resolved, product.images],
  );

  // Shared by the buy box's button and the sticky bar, so both always add
  // the same variant and quantity and agree on sold out.
  const cartButton: AddToCartButtonProps = {
    slug: product.slug,
    quantity,
    variantId: resolved?.activeVariation?.id as unknown as string,
    name: product.name,
    image: variantImage,
    unitPrice: Number(salePrice ?? regularPrice ?? 0),
    maxQty,
    description: product.short_description,
    disabled: !!resolved?.isUnavailable || !isInStock || quantity > qtyCap,
    label: resolved?.isUnavailable
      ? "Unavailable"
      : isInStock
        ? "Add to cart"
        : "Sold out",
    attributes: resolved?.selectedAttributes ?? {},
  };

  // "King · White" — the chosen options, for the sticky bar.
  const variantLabel = useMemo(
    () =>
      ((resolved?.activeVariation?.attributes ?? []) as { option?: string }[])
        .map((a) => a.option)
        .filter(Boolean)
        .join(" · "),
    [resolved],
  );

  const cartRowRef = useRef<HTMLDivElement>(null);

  const dispatch = useAppDispatch();
  const compareItems = useAppSelector(selectCompareItems);
  // Same hydration gate as ProductCard: compare state comes from
  // localStorage, which the server cannot see.
  const storeReady = useHydrated();
  const compared =
    storeReady &&
    compareItems.some((i) =>
      product.slug && i.slug ? i.slug === product.slug : i.id === product.id,
    );
  const compareFull =
    storeReady && compareItems.length >= MAX_COMPARE_ITEMS && !compared;

  const handleToggleCompare = useCallback(() => {
    dispatch(
      toggleCompare({
        id: product.id,
        slug: product.slug,
        name: product.name,
        image: variantImage ?? product.images?.[0]?.src ?? null,
        regularPrice: regularPrice != null ? String(regularPrice) : null,
        salePrice: salePrice != null ? String(salePrice) : null,
        onSale,
        priceHtml: product.price_html,
        inStock: isProductInStock(product),
        category: product.categories?.[0]?.name ?? categoryLabel ?? null,
        // Derived here rather than passed in: the compare table's Color
        // row must be populated the same way whether a product was added
        // from a card or from this page.
        colors: Array.from(
          new Set(
            (product.variations ?? [])
              .map(
                (v) =>
                  v.attributes?.find((a) => isColourOption(a.name ?? ""))
                    ?.option,
              )
              .filter((c): c is string => !!c),
          ),
        ),
        productType: product.type ?? null,
        product,
      }),
    );
  }, [
    dispatch,
    product,
    variantImage,
    regularPrice,
    salePrice,
    onSale,
    categoryLabel,
  ]);

  return (
    <div className="flex flex-col">
      {categoryLabel ? (
        <div className={cn(mobileIntroAbove && "hidden lg:block")}>
          <span className="mb-2 block text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            {categoryLabel}
          </span>
        </div>
      ) : null}

      <h1
        className={cn(
          "font-sans text-lg font-medium leading-tight text-foreground md:text-xl lg:text-2xl",
          mobileIntroAbove && "hidden lg:block",
        )}
      >
        {product.name}
      </h1>

      {/* Rating and price precede the description: "how much" is the
          question a shopper asks straight after "what is this", and it
          qualifies them in or out before they spend attention on copy.
          The description also falls back to the FULL description when
          short_description is empty, so leaving it here put whole
          paragraphs between the title and the price. */}
      {rating > 0 && reviewCount > 0 ? (
        <div className="mt-3">
          {/* Jumps straight to the reviews target — no smooth-scroll
              animation. Not the shared Rating component: lsahome has its
              own star treatment, and this keeps the look while adopting
              the behaviour. */}
          <ScrollLink
            to="reviews-section"
            offset={-76}
            className="inline-flex cursor-pointer items-center gap-2"
            aria-label={`Rated ${rating.toFixed(1)} out of 5 from ${reviewCount} reviews — read them`}
          >
            <StarRating rating={rating} />
            <span className="text-sm text-foreground">{rating.toFixed(1)}</span>
            <span className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline">
              ({reviewCount} reviews)
            </span>
          </ScrollLink>
          {product.bought_by ? (
            <span className="ml-2 text-sm text-muted-foreground">
              · <BoughtBy count={product.bought_by} className="text-sm" />
            </span>
          ) : null}
        </div>
      ) : product.bought_by ? (
        <div className="mt-3 text-sm text-muted-foreground">
          <BoughtBy count={product.bought_by} className="text-sm" />
        </div>
      ) : null}

      <div className="mt-4 flex items-center gap-3">
        {onSale && formattedSale && formattedRegular ? (
          <>
            <span className="text-base font-semibold text-foreground md:text-lg">
              {formattedSale}
            </span>
            <span className="text-xs text-muted-foreground line-through">
              {formattedRegular}
            </span>
            {/* Accent, not destructive: a sale is good news and the
                  red read as a warning. The warm clay is also the only
                  non-green on the page, so it actually draws the eye. */}
            <span className="rounded-full bg-accent/12 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wider text-accent">
              On Sale
            </span>
          </>
        ) : formattedRegular ? (
          <span className="text-base font-semibold text-foreground md:text-lg">
            {formattedRegular}
          </span>
        ) : (
          <span className="text-base font-semibold text-foreground md:text-lg">
            Price unavailable
          </span>
        )}
      </div>

      {product.description ? (
        <div className={cn("mt-4", mobileIntroAbove && "hidden lg:block")}>
          {/* Clamped to three lines. short_description reads like a
              fallback here but is not one: there is no column for it and
              the mapper hardcodes '', so EVERY product was rendering its
              full description in the buy box — paragraphs between the
              price and the variant selector.
              "Read more" opens the rest in place, the same as the mobile
              intro above the photos. It doesn't jump to the accordion:
              that renders in one of two places depending on
              showInfoSections and has no scroll target. Medium weight
              only: the muted tone is dark enough in this theme that
              forcing text-foreground would diverge from body copy
              elsewhere. */}
          <ClampedDescription
            html={product.description}
            // A notch past the plain size="sm" default (text-sm with no
            // desktop step) — text-sm/md:text-base, still short of
            // RichText's own size="base" scale.
            className="prose-p:font-normal prose-p:text-sm prose-p:md:text-base prose-li:font-normal prose-li:text-sm prose-li:md:text-base"
          />
        </div>
      ) : null}

      {/* Stacked under the photos, the options lead the panel (the
          name and description are above the photos then). */}
      <div
        className={cn(
          "mt-5",
          mobileIntroAbove && "max-lg:order-first max-lg:mt-0",
        )}
      >
        <VariantSelector product={product} onChange={handleVariantChange} />
      </div>

      {/* Gated on stock as well as eligibility: a monogram is an add-on
          to a purchase, so offering to personalise something that cannot
          be bought right now sends the shopper down a dead end. */}
      {monogramKind && isInStock ? (
        <div className="mt-5">
          <MonogramPdpPrompt kind={monogramKind} />
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-4">
        {/* Stepper and cart button share one row. The "Quantity" label
            is dropped — the −/+ controls around a number are already
            unambiguous, and the aria-labels carry the meaning for
            screen readers. h-11 on both keeps them the same height.
            Rendered even when the selected variant is sold out — a
            shopper can still pick a different, in-stock combination
            from the selector above without the whole buy box vanishing
            and reappearing; the cart button itself carries the
            sold-out state instead. */}
        <div ref={cartRowRef} className="flex items-stretch gap-3">
          <div className="flex shrink-0 items-center">
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              disabled={!isInStock}
              className="flex h-11 w-10 cursor-pointer items-center justify-center border border-border text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Decrease quantity"
            >
              <Minus className="h-4 w-4" />
            </button>
            <span className="flex h-11 w-12 items-center justify-center border-y border-border bg-background text-sm font-medium text-foreground">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.min(qtyCap, q + 1))}
              disabled={!isInStock}
              className="flex h-11 w-10 cursor-pointer items-center justify-center border border-border text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Increase quantity"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>

          <AddToCartButton
            {...cartButton}
            size="lg"
            className="h-11! w-full max-w-xs rounded-xs! bg-primary text-primary-foreground hover:bg-primary/90 disabled:opacity-100 disabled:bg-muted disabled:text-muted-foreground"
          />
        </div>

        {/* Secondary actions on their own row beneath the cart CTA.
            Each control wraps its icon and label together so the whole
            pill is clickable, not just the circle. */}
        <div className="mt-1 flex flex-wrap items-center gap-4">
          <WishlistAction
            item={{
              id: product.id,
              slug: product.slug,
              name: product.name,
              regularPrice: regularPrice != null ? String(regularPrice) : null,
              salePrice: salePrice != null ? String(salePrice) : null,
              onSale,
              image: variantImage,
              rating,
              reviews: reviewCount,
            }}
          />

          <CompareAction
            compared={compared}
            disabled={compareFull}
            onToggle={handleToggleCompare}
          />

          {/* Opens in a modal so the shopper keeps their place. The
              guide's own page stays crawlable for the search traffic
              it carries, and the modal links out to it. */}
          {productGuide ? (
            <SizeGuideModal entry={productGuide}>
              <SizeGuideAction />
            </SizeGuideModal>
          ) : null}

          {/* Opens the store's chat about this product, when the
              assistant is live on the website. */}
          <HelpMeChoose productSlug={product.slug} productName={product.name} />
        </div>

        {!isInStock ? (
          <p className="text-xs font-medium text-muted-foreground">
            This combination is currently out of stock.
          </p>
        ) : isVeryLowStock ? (
          // Accent with a dot rather than red text: urgency without
          // the page shouting an error at a shopper who has done
          // nothing wrong.
          <p className="flex items-center gap-2 text-xs font-medium text-accent">
            <span aria-hidden className="size-1.5 rounded-full bg-accent" />
            Only {maxQty} left in stock — order soon
          </p>
        ) : isLowStock ? (
          <p className="text-xs text-muted-foreground">
            Low stock — {maxQty} remaining
          </p>
        ) : null}
      </div>

      <div className="mt-8 border-t border-border pt-6">
        <Share
          title={product.name}
          text={`Take a look at the ${product.name} from LSA Home.`}
          image={variantImage ?? product.images?.[0]?.src ?? null}
        />
      </div>

      <StickyAddToCart
        anchorRef={cartRowRef}
        image={variantImage}
        variantLabel={variantLabel}
        price={onSale && formattedSale ? formattedSale : formattedRegular}
        compareAtPrice={onSale && formattedSale ? formattedRegular : null}
        cartButton={cartButton}
      />
    </div>
  );
}
