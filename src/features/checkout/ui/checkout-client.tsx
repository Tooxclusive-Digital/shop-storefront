"use client";

import { useEffect } from "react";
import { trackEvent } from "@/shared/analytics/track";

import Link from "next/link";
import { cn } from "@/lib/utils";
import { Form } from "@/shared/ui/form";
import { CheckoutContactSection } from "@/features/checkout/ui/checkout-contact-section";
import { CheckoutShippingSection } from "@/features/checkout/ui/checkout-shipping-section";
import { CheckoutPaymentSection } from "@/features/checkout/ui/checkout-payment-section";
import {
  CheckoutMobileSummary,
  CheckoutOrderSummary,
  CheckoutPlaceOrder,
  CheckoutTotals,
  type CheckoutTotalsData,
} from "@/features/checkout/ui/checkout-order-summary";

import { useCheckoutController } from "@/features/checkout/hooks/use-checkout-controller";
import { LoadingProgress } from "@/shared/ui/loading/loading-progress";
import { CheckoutSkeleton } from "@/features/checkout/ui/checkout-skeleton";
import type { Product } from "@/features/Products/types/products";

export function CheckoutClient({
  checkoutId,
  relatedProducts = [],
}: {
  checkoutId: string;
  relatedProducts?: Product[];
}) {
  useEffect(() => {
    trackEvent("begin_checkout", { checkoutId, path: "/checkout" });
  }, [checkoutId]);

  const {
    form,
    items,
    isSubmitting,
    deliveryMethod,
    canCalculateShipping,
    formattedSubtotal,
    formattedShipping,
    formattedDiscount,
    formattedTax,
    formattedTotal,
    isPricingDelivery,
    currencyCode,
    onSubmit,
    isLoading,
    pickupLocations,
    allPickupLocations,
    pickupStates,
    isLoadingPickupLocations,
    isSettingPickup,
    shippingOptions,
    isLoadingShippingOptions,
    isSettingShipping,
    appliedDiscountCodeId,
    applyDiscountCode,
    isApplyingDiscountCode,
    removeDiscountCode,
    isRemovingDiscountCode,
    storeNotAcceptingOrders,
  } = useCheckoutController(checkoutId);

  if (isLoading)
    return (
      <>
        <LoadingProgress />
        <CheckoutSkeleton />
      </>
    );

  // The merchant's subscription has lapsed. Nothing the shopper can do
  // about it, and retrying won't help — so replace the form rather than
  // leaving them poking at a checkout that will keep refusing.
  if (storeNotAcceptingOrders)
    return (
      <div className="min-h-screen bg-muted/30 text-foreground">
        <main className="mx-auto flex w-[95%] max-w-2xl flex-col items-center gap-4 py-20 text-center">
          <h1 className="text-2xl font-semibold">
            This store isn&apos;t accepting orders right now
          </h1>
          <p className="text-muted-foreground">
            Your items are still saved in your bag. Please check back soon, or
            contact the store directly if you need help with an order.
          </p>
          <Link
            href="/"
            className="mt-2 rounded-lg border px-5 py-2.5 text-sm font-medium underline-offset-4 hover:underline"
          >
            Continue browsing
          </Link>
        </main>
      </div>
    );

  const totals: CheckoutTotalsData = {
    formattedSubtotal,
    formattedShipping,
    formattedDiscount,
    formattedTax,
    formattedTotal,
    isPricingDelivery,
    canCalculateShipping,
    isPickup: deliveryMethod === "pickup",
    currencyCode,
  };
  const discount = {
    appliedDiscountCodeId,
    onApply: applyDiscountCode,
    isApplying: isApplyingDiscountCode,
    onRemove: removeDiscountCode,
    isRemoving: isRemovingDiscountCode,
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <CheckoutMobileSummary
        form={form}
        items={items}
        totals={totals}
        discount={discount}
        relatedProducts={relatedProducts}
      />

      {/* Two continuous panels from md up: a white form side and a grey
          order side meeting at one seam, so the page reads as a single
          surface split in two.

          The grey has to run to the right edge of the viewport, not
          stop at max-w-7xl — a capped panel leaves a white margin
          beside it and the split stops looking like the page and
          starts looking like a wide card. So the colour is painted
          full-bleed here, with the seam placed at the same 58.333%
          (7/12) the columns divide at, while the content inside stays
          capped and centred.

          items-stretch keeps the seam full-height: a flex item
          stretches to its tallest sibling, so the shorter column still
          paints down to the bottom. */}
      <div
        className={cn(
          "md:bg-linear-to-r md:from-background md:to-muted/40",
          // The seam is placed with calc, not a plain percentage: a
          // percentage is measured against the viewport, but the columns
          // divide inside the centred max-w-7xl, so the two only line up
          // at exactly 1280px and drift apart on anything wider.
          // min() reproduces the cap, and the 7/12 is taken of that.
          "md:from-[calc(50%-min(100vw,80rem)/2+min(100vw,80rem)*7/12)]",
          "md:to-[calc(50%-min(100vw,80rem)/2+min(100vw,80rem)*7/12)]",
        )}
      >
        <div className="mx-auto w-full max-w-7xl md:flex md:min-h-screen md:items-stretch">
          <Form {...form}>
            <section className="min-w-0 px-4 pb-12 pt-6 md:basis-7/12 md:px-10 md:py-12">
              {/* Capped and pushed toward the seam, so the fields sit
                  next to the order they're for rather than across a
                  wide gap from it. */}
              <div className="w-full max-w-xl space-y-10 md:ml-auto">
                <form
                  id="checkout-form"
                  onSubmit={form.handleSubmit(onSubmit)}
                  // Sections in one flat column, spaced rather than
                  // boxed: four cards stacked on a phone read as four
                  // separate forms.
                  className="space-y-10"
                  noValidate
                >
                  <CheckoutContactSection form={form} />
                  <CheckoutShippingSection
                    form={form}
                    pickupLocations={pickupLocations}
                    allPickupLocations={allPickupLocations}
                    pickupStates={pickupStates}
                    isLoadingPickupLocations={isLoadingPickupLocations}
                    shippingOptions={shippingOptions}
                    isLoadingShippingOptions={isLoadingShippingOptions}
                    isSettingShipping={isSettingShipping}
                    isSettingPickup={isSettingPickup}
                  />
                  <CheckoutPaymentSection
                    form={form}
                    canProceedToPayment={canCalculateShipping}
                    formattedTotal={
                      canCalculateShipping && !isPricingDelivery
                        ? formattedTotal
                        : null
                    }
                  />
                </form>

                {/* Phones: the total and the button end the form, where
                    the shopper finishes. From md up they're in the order
                    column instead. */}
                <div className="space-y-5 border-t pt-6 md:hidden">
                  <CheckoutTotals form={form} totals={totals} />
                  <CheckoutPlaceOrder
                    form={form}
                    totals={totals}
                    isSubmitting={isSubmitting}
                  />
                </div>
              </div>
            </section>

            <CheckoutOrderSummary
              form={form}
              items={items}
              totals={totals}
              discount={discount}
              relatedProducts={relatedProducts}
              isSubmitting={isSubmitting}
            />
          </Form>
        </div>
      </div>
    </div>
  );
}
