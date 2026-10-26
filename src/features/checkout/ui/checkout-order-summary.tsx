/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useId, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { useWatch } from "react-hook-form";
import { ChevronDown } from "lucide-react";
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

/** The money the summary shows, worked out by the checkout controller. */
export type CheckoutTotalsData = {
  formattedSubtotal: string;
  /** Null until the checkout has priced the delivery option. */
  formattedShipping: string | null;
  formattedDiscount?: string | null;
  /** Null when the store charges no tax — the row is omitted entirely
   *  rather than shown as a zero. */
  formattedTax?: string | null;
  formattedTotal: string;
  /** An option is picked but the checkout hasn't priced it yet. */
  isPricingDelivery: boolean;
  canCalculateShipping: boolean;
  isPickup: boolean;
  currencyCode: string;
};

export type CheckoutDiscountControls = {
  appliedDiscountCodeId?: string | null;
  onApply?: (code: string) => Promise<any>;
  isApplying?: boolean;
  onRemove?: () => Promise<any>;
  isRemoving?: boolean;
};

function itemCount(items: any[]) {
  return items.reduce((sum, it) => sum + Number(it.quantity ?? 0), 0);
}

function OrderLines({ items }: { items: any[] }) {
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">Your cart is empty.</p>;
  }
  return (
    // pt-2 and pr-2 leave room for the quantity badges, which sit over
    // each thumbnail's corner.
    <div className="space-y-4 pr-2 pt-2">
      {items.map((item) => (
        <CartItemRow
          key={`${item.id}-${JSON.stringify(item.attributes)}`}
          item={item}
        />
      ))}
    </div>
  );
}

function DiscountCode({ discount }: { discount: CheckoutDiscountControls }) {
  const [codeInput, setCodeInput] = useState("");
  const { appliedDiscountCodeId, onApply, isApplying, onRemove, isRemoving } =
    discount;
  const inputId = useId();

  if (!onApply && !onRemove) return null;

  const handleApply = async () => {
    if (!codeInput.trim() || !onApply) return;
    try {
      await onApply(codeInput.trim());
      setCodeInput("");
      toast.success("Discount code applied");
    } catch (e: any) {
      toast.error(e?.error?.message ?? e?.message ?? "Invalid discount code");
    }
  };

  const handleRemove = async () => {
    if (!onRemove) return;
    try {
      await onRemove();
    } catch (e: any) {
      toast.error(e?.error?.message ?? e?.message ?? "Failed to remove code");
    }
  };

  if (appliedDiscountCodeId) {
    return (
      <div className="flex min-h-11 items-center justify-between gap-3 text-sm">
        <span>Discount code applied</span>
        <button
          type="button"
          className="font-medium underline underline-offset-4 disabled:opacity-50"
          onClick={handleRemove}
          disabled={isRemoving}
        >
          Remove
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      <label htmlFor={inputId} className="sr-only">
        Discount code
      </label>
      <Input
        id={inputId}
        placeholder="Discount code"
        value={codeInput}
        onChange={(e) => setCodeInput(e.target.value)}
        // On the grey summary panel the Input's default bg-muted is the
        // colour of the surface behind it, so it needs a white fill to
        // read as a field.
        className="h-12 flex-1 bg-background"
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
        className="h-12 px-5"
        onClick={handleApply}
        disabled={!codeInput.trim() || isApplying}
      >
        Apply
      </Button>
    </div>
  );
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right">{children}</span>
    </div>
  );
}

/** Subtotal, delivery, tax and the total — the same block in the desktop
 *  column, the phone's summary panel and above the phone's button. */
export function CheckoutTotals({
  form,
  totals,
}: {
  form: CheckoutFormInstance;
  totals: CheckoutTotalsData;
}) {
  const state = useWatch({ control: form.control, name: "state" });

  const {
    formattedSubtotal,
    formattedShipping,
    formattedDiscount,
    formattedTax,
    formattedTotal,
    isPricingDelivery,
    isPickup,
    currencyCode,
  } = totals;

  // Says what's missing rather than showing a zero: an address first,
  // then (when the state has no options) a delivery option.
  const delivery = isPickup ? (
    "Free"
  ) : formattedShipping ? (
    formattedShipping
  ) : (
    <span className="text-muted-foreground">
      {isPricingDelivery
        ? "Calculating…"
        : state?.trim()
          ? "Choose a delivery option"
          : "Enter your address"}
    </span>
  );

  return (
    <div className="space-y-2.5 text-sm">
      <Row label="Subtotal">{formattedSubtotal}</Row>
      {formattedDiscount ? (
        <Row label="Discount">−{formattedDiscount}</Row>
      ) : null}
      <Row label={isPickup ? "Pickup" : "Delivery"}>{delivery}</Row>
      {/* After delivery, since tax can apply to both */}
      {formattedTax ? <Row label="Tax">{formattedTax}</Row> : null}

      <div className="flex items-baseline justify-between gap-4 border-t pt-3">
        <span className="text-base font-semibold">Total</span>
        <span className="flex items-baseline gap-2">
          <span className="text-xs text-muted-foreground">{currencyCode}</span>
          <span className="text-xl font-semibold tracking-tight tabular-nums">
            {formattedTotal}
          </span>
        </span>
      </div>
    </div>
  );
}

/** The button that places the order, saying what it's about to do, with
 *  the consent line under it. */
export function CheckoutPlaceOrder({
  form,
  totals,
  isSubmitting = false,
}: {
  form: CheckoutFormInstance;
  totals: CheckoutTotalsData;
  isSubmitting?: boolean;
}) {
  const { data, isLoading: isLoadingMethods } = usePaymentMethods();
  const methods: ApiPaymentMethod[] = useMemo(() => {
    const raw = (data as any)?.methods ?? (data as any)?.data?.methods ?? [];
    return Array.isArray(raw) ? (raw as ApiPaymentMethod[]) : [];
  }, [data]);
  const { active: payingIn } = useDisplayCurrency();

  const selectedValue = useWatch({
    control: form.control,
    name: "paymentMethod",
  }) as unknown;
  const isWhatsApp = selectedValue === "whatsapp";
  const isBank = selectedValue === "bank";
  const isOffline = isBank || selectedValue === "cash";

  // Enabled once there's a way to pay, even before delivery is sorted:
  // pressing it then points at the field that's missing, which a disabled
  // button can't do.
  const canPayNow =
    (!!payingIn || (!isLoadingMethods && methods.length > 0)) &&
    isValidPaymentValue(selectedValue);

  const totalIsFinal = totals.canCalculateShipping && !totals.isPricingDelivery;
  const label = isWhatsApp
    ? "Continue on WhatsApp"
    : isOffline
      ? "Place order"
      : totalIsFinal
        ? `Pay ${totals.formattedTotal}`
        : "Pay now";

  return (
    <div className="space-y-3">
      <Button
        type="submit"
        form="checkout-form"
        className={cn(
          "h-14 w-full text-base font-semibold",
          isWhatsApp &&
            "bg-[#25D366] text-white hover:bg-[#1ebe5a] focus-visible:ring-[#25D366]",
        )}
        isLoading={isSubmitting}
        disabled={!canPayNow || isSubmitting}
      >
        {label}
      </Button>

      {isBank ? (
        <p className="text-sm text-muted-foreground">
          The bank details and your order reference are on the next page.
        </p>
      ) : null}

      {/* Kept unconditional: a consent line is a legal requirement at
          checkout, not decoration, so it must not disappear for a store
          that has not configured its policy pages. */}
      <p className="text-xs text-muted-foreground">
        By placing your order, you agree to our{" "}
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
  );
}

interface CheckoutOrderSummaryProps {
  form: CheckoutFormInstance;
  items: any[];
  totals: CheckoutTotalsData;
  discount: CheckoutDiscountControls;
  relatedProducts?: Product[];
  isSubmitting?: boolean;
}

/** The order column beside the form, from md up. */
export function CheckoutOrderSummary({
  form,
  items,
  totals,
  discount,
  relatedProducts = [],
  isSubmitting = false,
}: CheckoutOrderSummaryProps) {
  const count = itemCount(items);

  return (
    <aside className="hidden w-full min-w-0 md:block md:basis-5/12 md:px-10 md:py-12">
      <div className="max-w-md space-y-5 md:sticky md:top-12">
        <div className="flex items-baseline justify-between">
          <h2 className="text-lg font-semibold tracking-tight">
            Order summary
          </h2>
          {count > 0 ? (
            <span className="text-sm text-muted-foreground">
              {count} item{count === 1 ? "" : "s"}
            </span>
          ) : null}
        </div>

        {/* Capped so a long cart can't push the button out of the
            sticky column's reach. */}
        <div className="max-h-88 overflow-y-auto">
          <OrderLines items={items} />
        </div>

        <div className="border-t pt-5">
          <DiscountCode discount={discount} />
        </div>

        <div className="border-t pt-5">
          <CheckoutTotals form={form} totals={totals} />
        </div>

        <CheckoutPlaceOrder
          form={form}
          totals={totals}
          isSubmitting={isSubmitting}
        />

        {relatedProducts.length > 0 && (
          <div className="border-t pt-5">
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

/** Phones: the order folded into a bar under the header, showing the
 *  total, so the form comes first and the cart is a tap away. */
export function CheckoutMobileSummary({
  form,
  items,
  totals,
  discount,
  relatedProducts = [],
}: Omit<CheckoutOrderSummaryProps, "isSubmitting">) {
  const [open, setOpen] = useState(false);
  const panelId = useId();

  return (
    <div className="border-b bg-muted/40 md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen((o) => !o)}
        className="flex h-14 w-full items-center justify-between gap-3 px-4"
      >
        <span className="flex items-center gap-1.5 text-sm font-medium">
          {open ? "Hide order summary" : "Show order summary"}
          <ChevronDown
            className={cn("size-4 transition-transform", open && "rotate-180")}
            aria-hidden
          />
        </span>
        <span className="text-base font-semibold tabular-nums">
          {totals.formattedTotal}
        </span>
      </button>

      {open ? (
        <div id={panelId} className="space-y-5 px-4 pb-6">
          <OrderLines items={items} />
          <div className="border-t pt-5">
            <DiscountCode discount={discount} />
          </div>
          <div className="border-t pt-5">
            <CheckoutTotals form={form} totals={totals} />
          </div>
          {relatedProducts.length > 0 && (
            <div className="border-t pt-5">
              <CartUpsellRail
                title="You may also like"
                products={relatedProducts}
              />
            </div>
          )}
        </div>
      ) : null}
    </div>
  );
}
