"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Element } from "react-scroll";
import { toast } from "sonner";
import { Minus, Plus } from "lucide-react";
import type {
  BundleDetail,
  Product,
  ProductReview,
} from "@/features/Products/types/products";
import {
  BundleComponentCard,
  type ComponentResolution,
} from "./bundle-component-card";
import { BundleGallery } from "./bundle-gallery";
import { Button } from "@/shared/ui/button";
import { Share } from "@/shared/ui/share";
import {
  useDisplayMoney,
  useDisplayPriceDifference,
} from "@/features/display-currency/hooks/use-display-money";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { addBundleToCartAndSync } from "@/store/cart-sync-thunk";
import { gaEvent } from "@/features/integrations/config/ga";
import { WishlistButton } from "@/features/Products/ui/ProductInfo/wishlist-button";
import { ProductDetailsUnderArea } from "../../product-details-under-area";
import { ProductRecommendations } from "../../../ProductRecommendations/product-recommendation";
import { WriteReviewDialog } from "@/features/reviews/ui/write-review-dialog";
import { Breadcrumb } from "@/shared/seo/breadcrumb";
import { getCategoryHref } from "@/shared/utils/getCategoryHref";
import type { StorefrontConfigV1 } from "@/config/types/types";

interface BundlePageClientProps {
  bundle: BundleDetail;
  product: Product;
  reviews: ProductReview[];
  relatedProducts: Product[];
  config: StorefrontConfigV1;
  user?: { name: string; email: string } | null;
}

// Same cap as the regular product page's stepper.
const MAX_QTY = 10;

const itemDomId = (componentProductId: string) =>
  `bundle-item-${componentProductId}`;

export function BundlePageClient({
  bundle,
  product,
  reviews,
  relatedProducts,
  config,
  user,
}: BundlePageClientProps) {
  const formatMoney = useDisplayMoney();
  // The gap between the two prices as shown, not the saving converted on
  // its own (which would round up to .99 and overstate it).
  const priceGap = useDisplayPriceDifference();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const storeCurrency = useAppSelector((s) => s.runtimeConfig.currency.code);

  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const handleWriteReview = () => setIsReviewDialogOpen(true);
  const handleReviewSubmitted = () => router.refresh();

  const productUiConfig = config.ui?.product;

  const [resolutions, setResolutions] = useState<
    Record<string, ComponentResolution>
  >({});
  const [focusImage, setFocusImage] = useState<string | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);

  // Bring an item's picture forward when the shopper changes its options —
  // but not for the first report each card makes on mount, or the page
  // would open on the last item's photo.
  const lastImages = useRef<Record<string, string | null>>({});
  const handleResolution = useCallback(
    (componentProductId: string, r: ComponentResolution) => {
      const seen = componentProductId in lastImages.current;
      if (seen && r.image && lastImages.current[componentProductId] !== r.image) {
        setFocusImage(r.image);
      }
      lastImages.current[componentProductId] = r.image;
      setResolutions((prev) => ({ ...prev, [componentProductId]: r }));
    },
    [],
  );
  const onChangeById = useMemo(
    () =>
      Object.fromEntries(
        bundle.components.map((c) => [
          c.componentProductId,
          (r: ComponentResolution) => handleResolution(c.componentProductId, r),
        ]),
      ),
    [bundle.components, handleResolution],
  );

  // The bundle's own photos first (the merchant's hero shot), then every
  // item's, then their variants' — deduped.
  const galleryImages = useMemo(() => {
    const seen = new Set<string>();
    const out: string[] = [];
    const push = (src?: string | null) => {
      if (!src || seen.has(src)) return;
      seen.add(src);
      out.push(src);
    };

    for (const img of product.images ?? []) push(img?.src);
    for (const c of bundle.components) {
      push(c.image?.src);
      for (const attr of c.attributes ?? []) {
        for (const o of attr.optionImages ?? []) {
          for (const img of o.images) push(img.src);
        }
      }
      for (const v of c.variations) {
        push(v.image?.src);
        for (const img of v.images ?? []) push(img?.src);
      }
    }
    return out;
  }, [product.images, bundle.components]);

  // The first item still stopping the sale, and why — in item order, so
  // the shopper is walked through the list top to bottom.
  const blocker = useMemo(() => {
    for (const c of bundle.components) {
      const r = resolutions[c.componentProductId];
      if (!r) return { component: c, message: null };
      if (r.missing.length) {
        return {
          component: c,
          message: `Choose a ${r.missing[0].toLowerCase()} for ${c.name}`,
        };
      }
      if (r.unavailable) {
        return {
          component: c,
          message: `${c.name} isn't available in that combination`,
        };
      }
      if (r.outOfStock) {
        return { component: c, message: `${c.name} is out of stock in that option` };
      }
    }
    return null;
  }, [bundle.components, resolutions]);

  const ready = blocker === null;

  // Priced as the backend prices it: each item's current price times how
  // many are included, minus the bundle discount, to the kobo.
  const pricing = useMemo(() => {
    if (!ready) return null;
    let separately = 0;
    for (const c of bundle.components) {
      const r = resolutions[c.componentProductId];
      separately += (r?.unitPrice ?? 0) * c.quantity;
    }
    const total =
      Math.round(separately * (1 - bundle.discountPercent / 100) * 100) / 100;
    return { total, separately, saving: separately - total };
  }, [ready, bundle.components, bundle.discountPercent, resolutions]);

  // How many whole bundles the stock allows; null when no item tracks stock.
  const maxBundles = useMemo(() => {
    let max: number | null = null;
    for (const c of bundle.components) {
      const stock = resolutions[c.componentProductId]?.stock;
      if (stock == null) continue;
      const fits = Math.floor(stock / c.quantity);
      max = max == null ? fits : Math.min(max, fits);
    }
    return max;
  }, [bundle.components, resolutions]);

  const qtyCap = Math.max(1, Math.min(MAX_QTY, maxBundles ?? MAX_QTY));
  const qty = Math.min(quantity, qtyCap);

  const hasFiredView = useRef(false);
  useEffect(() => {
    if (hasFiredView.current) return;
    hasFiredView.current = true;
    gaEvent("view_item", {
      currency: storeCurrency,
      value: bundle.priceRange.min,
      items: [
        {
          item_id: product.id,
          item_name: bundle.name,
          item_category: product.categories?.[0]?.name ?? undefined,
          price: bundle.priceRange.min,
          quantity: 1,
        },
      ],
    });
    // Once per page view; storeCurrency is fixed for the session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddToBag = async () => {
    if (!ready || !pricing) {
      if (blocker) {
        document
          .getElementById(itemDomId(blocker.component.componentProductId))
          ?.scrollIntoView({ behavior: "smooth", block: "start" });
        if (blocker.message) toast.error(blocker.message);
      }
      return;
    }

    setIsAdding(true);
    try {
      const result = await dispatch(
        addBundleToCartAndSync({
          bundleProductId: bundle.id,
          quantity: qty,
          selections: bundle.components.map((c) => ({
            componentProductId: c.componentProductId,
            variantId: resolutions[c.componentProductId]!.variantId!,
          })),
        }),
      );

      if (addBundleToCartAndSync.rejected.match(result)) {
        const payload = result.payload as { message?: string } | undefined;
        toast.error(payload?.message ?? "Unable to add bundle to cart");
        return;
      }

      gaEvent("add_to_cart", {
        currency: storeCurrency,
        value: pricing.total * qty,
        items: [
          {
            item_id: product.id,
            item_name: bundle.name,
            price: pricing.total,
            quantity: qty,
          },
        ],
      });
      toast.success("Added to bag");
    } finally {
      setIsAdding(false);
    }
  };

  const itemCount = bundle.components.length;
  const soldOut = maxBundles === 0;

  return (
    <section className="py-8">
      <div className="mx-auto w-[95%]">
        <Breadcrumb
          items={[
            { label: "Home", href: "/" },
            ...product.categories.map((cat) => ({
              label: cat.name,
              href: getCategoryHref(cat),
            })),
            { label: bundle.name },
          ]}
        />

        <div className="mt-6 grid items-start gap-3 md:grid-cols-[1.3fr_1fr] md:gap-3">
          <div className="min-w-0 self-start md:sticky md:top-24">
            <BundleGallery
              images={galleryImages}
              alt={bundle.name}
              focusImage={focusImage}
              config={productUiConfig}
            />
          </div>

          <div className="flex flex-col p-4">
            <header className="mb-5">
              <h1 className="text-lg font-semibold md:text-2xl">
                {bundle.name}
              </h1>

              <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="text-lg font-semibold tabular-nums md:text-xl">
                  {pricing
                    ? formatMoney(pricing.total)
                    : `From ${formatMoney(bundle.priceRange.min)}`}
                </span>
                {pricing && pricing.saving > 0 && (
                  <span className="text-sm text-muted-foreground line-through tabular-nums md:text-base">
                    {formatMoney(pricing.separately)}
                  </span>
                )}
                {bundle.discountPercent > 0 && (
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-semibold text-primary">
                    {pricing && pricing.saving > 0
                      ? `Save ${priceGap(pricing.separately, pricing.total)}`
                      : `Save ${bundle.discountPercent}%`}
                  </span>
                )}
              </div>

              <p className="mt-1 text-xs text-muted-foreground">
                {itemCount} item{itemCount === 1 ? "" : "s"}
                {bundle.discountPercent > 0
                  ? ` · ${bundle.discountPercent}% off when bought together`
                  : " bought together"}
              </p>

              {product.description && (
                <div
                  className="prose prose-sm prose-p:mt-0 prose-p:mb-2 mt-3 text-xs text-muted-foreground md:text-sm"
                  dangerouslySetInnerHTML={{ __html: product.description }}
                />
              )}
            </header>

            <section aria-labelledby="bundle-items-heading">
              <h2
                id="bundle-items-heading"
                className="mb-3 text-sm font-semibold"
              >
                What&apos;s in the bundle
              </h2>
              <ol className="space-y-3">
                {bundle.components.map((component, index) => (
                  <BundleComponentCard
                    key={component.componentProductId}
                    id={itemDomId(component.componentProductId)}
                    component={component}
                    step={index + 1}
                    onChange={onChangeById[component.componentProductId]}
                  />
                ))}
              </ol>
            </section>

            <div className="mt-6 flex flex-col gap-3">
              {/* Stepper, button and wishlist share one row, as on the
                  regular product page. */}
              <div className="flex items-stretch gap-3">
                <div className="flex shrink-0 items-center">
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.max(1, qty - 1))}
                    disabled={qty <= 1 || soldOut}
                    className="flex h-11 w-10 cursor-pointer items-center justify-center border border-border text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="h-4 w-4" />
                  </button>
                  <span className="flex h-11 w-12 items-center justify-center border-y border-border bg-background text-sm font-medium text-foreground">
                    {qty}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity(Math.min(qtyCap, qty + 1))}
                    disabled={qty >= qtyCap || soldOut}
                    className="flex h-11 w-10 cursor-pointer items-center justify-center border border-border text-foreground transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
                    aria-label="Increase quantity"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>

                {/* Stays tappable while a choice is missing: tapping takes
                    the shopper to the item that needs it. */}
                <Button
                  type="button"
                  size="lg"
                  onClick={handleAddToBag}
                  disabled={isAdding || soldOut}
                  aria-disabled={!ready}
                  className={[
                    "h-11 w-full max-w-xs rounded-xs",
                    ready ? "" : "opacity-60",
                  ].join(" ")}
                >
                  {isAdding ? "Adding…" : soldOut ? "Sold out" : "Add to bag"}
                </Button>

                <WishlistButton
                  item={{
                    id: product.id,
                    slug: product.slug,
                    name: bundle.name,
                    regularPrice: String(
                      pricing?.separately ?? bundle.priceRange.min,
                    ),
                    salePrice: pricing ? String(pricing.total) : null,
                    onSale: !!pricing && pricing.saving > 0,
                    image: galleryImages[0] ?? null,
                  }}
                />
              </div>

              {!ready && blocker?.message ? (
                <p className="text-xs text-muted-foreground">
                  {blocker.message}
                </p>
              ) : ready && maxBundles != null && maxBundles > 0 && maxBundles <= 10 ? (
                <p className="text-[11px] text-muted-foreground">
                  Only {maxBundles} left
                </p>
              ) : null}

              <div className="mt-2 border-t border-border pt-6">
                <Share title={bundle.name} image={galleryImages[0] ?? null} />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-24 bg-gray-50 px-10 py-8">
        <Element name="reviews-section">
          <ProductDetailsUnderArea
            product={product}
            showInfoSections={false}
            defaultTab="description"
            reviews={reviews}
            onWriteReview={handleWriteReview}
          />
        </Element>
      </div>

      <div className="mx-auto w-[95%]">
        <ProductRecommendations
          product={product}
          relatedProducts={relatedProducts}
          config={productUiConfig}
          className="mt-24"
        />
      </div>

      <WriteReviewDialog
        productId={product.id}
        open={isReviewDialogOpen}
        onOpenChange={setIsReviewDialogOpen}
        onSubmitted={handleReviewSubmitted}
        user={user}
        slug={product.slug}
      />
    </section>
  );
}
