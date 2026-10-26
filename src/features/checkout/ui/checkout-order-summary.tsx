/* eslint-disable @typescript-eslint/no-explicit-any */
// app/checkout/_components/checkout-order-summary.tsx
"use client";

import { useMemo, useState } from "react";
import { useWatch } from "react-hook-form";
import { cn } from "@/lib/utils";
import { useDisplayCurrency } from "@/features/display-currency/hooks/use-display-currency";
import { CartItemRow } from "./cart-item-row";
import { CartUpsellRail } from "@/features/cart/ui/cart-upsell-rail";
import type { Product } from "@/features/Products/types/products";
import type { CheckoutFormInstance } from "@/features/checkout/types/checkout";
import { Input } from "@/shared/ui/input";
import { Button } from "@/shared/ui/button";
import { toast } from "sonner";
import { usePaymentMethods } from "../hooks/use-payment-methods";
import type { ApiPaymentMethod } from "../types/payment-methods.type";

// Helper: does this look like a valid selection?
function isValidPaymentValue(v: unknown) {
  if (typeof v !== "string") return false;
  if (v === "bank") return true;
  if (v === "cash") return true;
  if (v === "whatsapp") return true;
  if (v.startsWith("gateway:") && v.split(":")[1]?.trim()) return true;
  return false;
}

interface CheckoutOrderSummaryProps {
  form: CheckoutFormInstance;
  items: any[]; // or your CartItem type
  formattedSubtotal: string;
  formattedShipping: string | null;
  formattedDiscount?: string | null;
  /** Null when the store charges no tax — the row is omitted entirely
   *  rather than shown as a zero. */
  formattedTax?: string | null;
  formattedTotal: string;
  canCalculateShipping: boolean;
  isPickup: boolean; // 👈 NEW
  relatedProducts?: Product[];
  appliedDiscountCodeId?: string | null;
  onApplyDiscountCode?: (code: string) => Promise<any>;
  isApplyingDiscountCode?: boolean;
  onRemoveDiscountCode?: () => Promise<any>;
  isRemovingDiscountCode?: boolean;
  isSubmitting?: boolean;
}

export function CheckoutOrderSummary({
  form,
  items,
  formattedSubtotal,
  formattedShipping,
  formattedDiscount,
  formattedTax,
  formattedTotal,
  canCalculateShipping,
  isPickup,
  relatedProducts = [],
  appliedDiscountCodeId,
  onApplyDiscountCode,
  isApplyingDiscountCode,
  onRemoveDiscountCode,
  isRemovingDiscountCode,
  isSubmitting = false,
}: CheckoutOrderSummaryProps) {
  const [codeInput, setCodeInput] = useState("");

  const { data, isLoading: isLoadingMethods } = usePaymentMethods();
  const methods: ApiPaymentMethod[] = useMemo(() => {
    const raw = (data as any)?.methods ?? (data as any)?.data?.methods ?? [];
    return Array.isArray(raw) ? (raw as ApiPaymentMethod[]) : [];
  }, [data]);

  const selectedValue = form.watch("paymentMethod") as unknown;
  const isWhatsAppSelected = selectedValue === "whatsapp";

  // Once an address is in, what's missing is the delivery option, so the
  // shipping line says that rather than still asking for the address.
  const [address1, addressState] = useWatch({
    control: form.control,
    name: ["address1", "state"],
  });
  const hasAddress = !!address1?.trim() && !!addressState?.trim();

  const canPayNow =
    !isLoadingMethods &&
    methods.length > 0 &&
    isValidPaymentValue(selectedValue) &&
    canCalculateShipping;

  // Mirrors the wording of the cards in the payment section so the two
  // read as the same choice, not two different vocabularies.
  // Paying in another currency is by card to SalesCenta, labelled "Card" in
  // the payment section too.
  const { active: payingIn } = useDisplayCurrency();
  const selectedMethodLabel = useMemo(() => {
    const v = String(selectedValue ?? "");
    if (payingIn && v === "gateway:stripe") return "Card";
    if (v === "bank") return "Bank transfer";
    if (v === "cash") return "Cash";
    if (v === "whatsapp") return "WhatsApp";
    if (v.startsWith("gateway:")) {
      const provider = v.split(":")[1]?.trim();
      if (!provider) return null;
      return provider.charAt(0).toUpperCase() + provider.slice(1);
    }
    return null;
  }, [selectedValue, payingIn]);

  const submitLabel = isWhatsAppSelected
    ? "Continue on WhatsApp"
    : selectedValue === "bank" || selectedValue === "cash"
      ? "Place order"
      : "Pay now";

  const handleApply = async () => {
    if (!codeInput.trim() || !onApplyDiscountCode) return;
    try {
      await onApplyDiscountCode(codeInput.trim());
      setCodeInput("");
      toast.success("Discount code applied");
    } catch (e: any) {
      toast.error(e?.error?.message ?? e?.message ?? "Invalid discount code");
    }
  };

  const handleRemove = async () => {
    if (!onRemoveDiscountCode) return;
    try {
      await onRemoveDiscountCode();
    } catch (e: any) {
      toast.error(e?.error?.message ?? e?.message ?? "Failed to remove code");
    }
  };
  return (
    <aside
      className={cn(
        // 5 of 12, against the form column's 7. Payment moved back to
        // the left column, so this panel is items and totals only — it
        // no longer needs an even half, and the form's three-across
        // city/state/postcode row uses the width better.
        "w-full min-w-0 md:basis-5/12",
        // Grey on mobile, where the columns stack and each paints its
        // own block. From md up the full-bleed layer in checkout-client
        // paints both sides edge to edge, so this goes transparent
        // rather than repainting the same pixels.
        //
        // Note the old md:sticky is gone from here: a sticky element
        // cannot also stretch, and the seam reaching the bottom is what
        // makes the two-panel look work. It moved to the inner div.
        "bg-muted/40 px-4 pb-8 md:bg-transparent md:px-10 md:py-12",
      )}
    >
      <div className="rounded-xl border bg-card p-5 md:sticky md:top-12 md:rounded-none md:border-0 md:bg-transparent md:p-0">
        <div className="flex items-center justify-between mb-3">
          {/* "Your order", not "Order summary" — this panel now carries the
              payment choice and the button that places the order, so it is
              the order itself rather than a summary of one. The cart page
              keeps "Order summary", where it genuinely is just totals. */}
          <h2 className="text-lg font-semibold tracking-tight">Your order</h2>
          {items.length > 0 &&
            (() => {
              const itemCount = items.reduce(
                (sum, it) => sum + Number(it.quantity ?? 0),
                0,
              );
              return (
                <span className="text-xs text-muted-foreground">
                  {itemCount} item{itemCount === 1 ? "" : "s"}
                </span>
              );
            })()}
        </div>

        {/* Items list */}
        <div className="pb-3 space-y-3 overflow-y-auto text-sm border-b md:max-h-100">
          {items.length === 0 ? (
            <p className="text-sm text-muted-foreground">Your cart is empty.</p>
          ) : (
            items.map((item) => (
              <CartItemRow
                key={`${item.id}-${JSON.stringify(item.attributes)}`}
                item={item}
              />
            ))
          )}
        </div>

        {/* Discount code */}
        {(onApplyDiscountCode || onRemoveDiscountCode) && (
          <div className="pb-3 mt-3 border-b">
            {appliedDiscountCodeId ? (
              <div className="flex items-center justify-between px-3 py-2 text-sm rounded-md bg-emerald-50 dark:bg-emerald-950">
                <span className="text-emerald-700 dark:text-emerald-400">
                  Discount code applied
                </span>
                <button
                  type="button"
                  className="text-xs underline underline-offset-2 text-muted-foreground"
                  onClick={handleRemove}
                  disabled={isRemovingDiscountCode}
                >
                  Remove
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Input
                  placeholder="Discount code"
                  value={codeInput}
                  onChange={(e) => setCodeInput(e.target.value)}
                  // md only: on the grey desktop panel the Input's
                  // default bg-muted is the same colour as the surface
                  // behind it, so it needs a white fill to read as a
                  // field. On mobile it sits on a white card, where the
                  // muted default is what separates it.
                  className="h-10 flex-1 md:bg-background"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleApply();
                    }
                  }}
                />
                <Button
                  type="button"
                  variant="clean"
                  size="sm"
                  className="h-10"
                  onClick={handleApply}
                  disabled={!codeInput.trim() || isApplyingDiscountCode}
                >
                  Apply
                </Button>
              </div>
            )}
          </div>
        )}

        {/* Cost summary */}
        <div className="mt-3 space-y-2 text-sm">
          {/* Subtotal */}
          <div className="flex items-center justify-between">
            <span className="text-muted-foreground">Subtotal</span>
            <span className="font-medium">{formattedSubtotal}</span>
          </div>

          {/* Discount */}
          {formattedDiscount && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Discount</span>
              <span className="font-medium text-emerald-700 dark:text-emerald-400">
                -{formattedDiscount}
              </span>
            </div>
          )}

          {/* Shipping – hidden completely for pickup */}
          {!isPickup && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Shipping</span>
              {canCalculateShipping ? (
                formattedShipping ? (
                  <span className="font-medium">{formattedShipping}</span>
                ) : (
                  <span className="text-xs text-muted-foreground">
                    Calculating shipping…
                  </span>
                )
              ) : (
                <span className="text-xs text-muted-foreground">
                  {hasAddress
                    ? "Choose a delivery option"
                    : "Enter shipping address"}
                </span>
              )}
            </div>
          )}

          {/* Tax — after shipping, since it can apply to both */}
          {formattedTax && (
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Tax</span>
              <span className="font-medium">{formattedTax}</span>
            </div>
          )}

          {/* Total */}
          <div className="flex items-center justify-between pt-2 text-base font-semibold border-t">
            <span>
              {isPickup
                ? "Total"
                : canCalculateShipping
                  ? "Total"
                  : "Total (excl. shipping)"}
            </span>
            <span>{formattedTotal}</span>
          </div>
        </div>

        {/* The controls live with the rest of the form on the left —
            bank transfer and WhatsApp each expand into a block of
            fields, and putting those here buried the totals and pushed
            the button off-screen. What stays is the decision itself, so
            the button still says what it is about to do. */}
        {selectedMethodLabel && (
          <div className="mt-4 flex items-center justify-between gap-3 border-t pt-4 text-sm">
            <span className="text-muted-foreground">Payment method</span>
            <span className="truncate font-medium">{selectedMethodLabel}</span>
          </div>
        )}

        <Button
          type="submit"
          form="checkout-form"
          className={cn(
            "w-full h-12 mt-4 text-base font-bold",
            isWhatsAppSelected &&
              "bg-[#25D366] hover:bg-[#1ebe5a] text-white focus-visible:ring-[#25D366]",
          )}
          isLoading={isSubmitting}
          disabled={!canPayNow || isSubmitting}
        >
          {submitLabel}
        </Button>

        {relatedProducts.length > 0 && (
          <div className="pt-4 mt-5 border-t">
            <CartUpsellRail
              title="You may also like"
              products={relatedProducts}
            />
          </div>
        )}
      </div>
    </aside>
  );
}
