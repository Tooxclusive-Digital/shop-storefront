"use client";

import { useEffect } from "react";
import { trackEvent } from "@/shared/analytics/track";

import Link from "next/link";
import { Form } from "@/shared/ui/form";
import { CheckoutContactSection } from "@/features/checkout/ui/checkout-contact-section";
import { CheckoutDeliverySection } from "@/features/checkout/ui/checkout-delivery-section";
import { CheckoutShippingSection } from "@/features/checkout/ui/checkout-shipping-section";
import { CheckoutOrderSummary } from "@/features/checkout/ui/checkout-order-summary";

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
    isSummaryOpen,
    toggleSummary,
    deliveryMethod,
    canCalculateShipping,
    formattedSubtotal,
    formattedShipping,
    formattedDiscount,
    formattedTax,
    formattedTotal,
    mobileAmount,
    onSubmit,
    isLoading,
    pickupLocations,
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

  return (
    <div className="min-h-screen bg-muted/30 text-foreground">
      {/* max-w-7xl rather than 6xl: with the form and summary sharing the
          row evenly, 6xl left each column ~564px and the three-across
          city/state/postcode row cramped. */}
      <main className="mx-auto flex w-[95%] max-w-7xl flex-col gap-6 py-6 md:flex-row md:gap-8 md:py-10">
        <div className="flex items-center justify-between rounded-lg border bg-card px-4 py-3 shadow-sm md:hidden">
          <button
            type="button"
            className="text-sm font-medium underline underline-offset-4"
            onClick={toggleSummary}
          >
            {isSummaryOpen ? "Hide order" : "Show order"}
          </button>
          <span className="text-sm font-semibold">{mobileAmount}</span>
        </div>

        {/* The provider wraps BOTH columns, not just the form element:
            the payment fields now live in the order panel on the right,
            and every FormField there needs this context. The <form> tag
            itself stays in the left column — the Pay button targets it by
            id, so it does not need to contain it. */}
        <Form {...form}>
          <section className="flex-1 space-y-6">
            <form
              id="checkout-form"
              onSubmit={form.handleSubmit(onSubmit)}
              className="space-y-8"
              noValidate
            >
              <CheckoutContactSection form={form} />
              <CheckoutDeliverySection form={form} />
              <CheckoutShippingSection
                form={form}
                pickupLocations={pickupLocations}
                isLoadingPickupLocations={isLoadingPickupLocations}
                shippingOptions={shippingOptions}
                isLoadingShippingOptions={isLoadingShippingOptions}
                isSettingShipping={isSettingShipping}
                isSettingPickup={isSettingPickup}
              />
              <div className="flex flex-col gap-3 border-t pt-4">
                {/* Kept unconditional: a consent line is a legal
                    requirement at checkout, not decoration, so it must
                    not disappear for a store that has not configured its
                    policy pages. Those pages 404 for such a store, which
                    is a content gap to close per store rather than a
                    reason to drop the consent notice. */}
                <p className="text-xs text-muted-foreground">
                  By continuing, you agree to our{" "}
                  <Link href="/policies/terms-of-service" className="underline">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/policies/privacy-policy" className="underline">
                    Privacy Policy
                  </Link>
                  .
                </p>
              </div>
            </form>
          </section>

          <CheckoutOrderSummary
            form={form}
            items={items}
            formattedSubtotal={formattedSubtotal}
            formattedShipping={formattedShipping}
            formattedDiscount={formattedDiscount}
            formattedTax={formattedTax}
            formattedTotal={formattedTotal}
            isSummaryOpen={isSummaryOpen}
            canCalculateShipping={canCalculateShipping}
            isPickup={deliveryMethod === "pickup"}
            relatedProducts={relatedProducts}
            appliedDiscountCodeId={appliedDiscountCodeId}
            onApplyDiscountCode={applyDiscountCode}
            isApplyingDiscountCode={isApplyingDiscountCode}
            onRemoveDiscountCode={removeDiscountCode}
            isRemovingDiscountCode={isRemovingDiscountCode}
            isSubmitting={isSubmitting}
          />
        </Form>
      </main>
    </div>
  );
}
