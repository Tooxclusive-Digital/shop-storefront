/* eslint-disable @typescript-eslint/no-explicit-any */
// src/types/checkout.ts
import { z } from "zod";
import type { UseFormReturn } from "react-hook-form";

export const checkoutSchema = z
  .object({
    // contact
    email: z
      .string()
      .optional()
      .refine((v) => !v?.trim() || z.email().safeParse(v).success, {
        message: "Please enter a valid email address",
      }),
    marketingOptIn: z.boolean(),

    // shipping fields (make optional at base level)
    country: z.string().optional(),
    state: z.string().optional(),
    city: z.string().optional(),
    address1: z.string().optional(),
    firstName: z.string().optional(),
    lastName: z.string().optional(),
    phone: z.string().optional(),
    address2: z.string().optional(),
    postalCode: z.string().optional(),
    // pickup fields (optional at base level)
    pickupState: z.string(),
    pickupLocationId: z.string().optional(),

    // shipping option (customer-selected)
    shippingOptionId: z.string().optional(),

    paymentMethod: z.union([
      z.literal("bank"),
      z.literal("cash"),
      z.literal("pos"),
      z.literal("whatsapp"),
      z.string().regex(/^gateway:[a-z0-9_-]+$/i, "Invalid gateway method"),
    ]),
    // "" is the unchosen state — the form starts with neither method
    // selected so the shopper actively picks. Validation below still
    // requires one of the real values before submit.
    deliveryMethod: z.enum(["shipping", "pickup", ""]),
  })
  .superRefine((v, ctx) => {
    const isWhatsApp = v.paymentMethod === "whatsapp";

    // Every other payment method needs a real email for order updates;
    // WhatsApp reaches the customer via phone instead.
    if (!isWhatsApp && !v.email?.trim()) {
      ctx.addIssue({ code: "custom", path: ["email"], message: "Required" });
    }

    if (!v.deliveryMethod) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["deliveryMethod"],
        message: "Choose how you'd like your order delivered",
      });
    }

    if (v.deliveryMethod === "shipping") {
      // WhatsApp only needs the delivery method decided, not the detailed
      // address fields — name/phone are covered by its own block below.
      const req = isWhatsApp
        ? []
        : ([
            ["country", v.country],
            ["state", v.state],
            ["address1", v.address1],
            ["firstName", v.firstName],
            ["lastName", v.lastName],
            ["phone", v.phone],
          ] as const);

      for (const [field, val] of req) {
        if (!val?.trim()) {
          ctx.addIssue({ code: "custom", path: [field], message: "Required" });
        }
      }
    }

    if (v.deliveryMethod === "pickup") {
      if (!v.pickupState?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["pickupState"],
          message: "Select a state",
        });
      }
      if (!v.pickupLocationId?.trim()) {
        ctx.addIssue({
          code: "custom",
          path: ["pickupLocationId"],
          message: "Select a pickup point",
        });
      }
      // The name is who the store hands the order to at the counter.
      for (const [field, val] of [
        ["firstName", v.firstName],
        ["lastName", v.lastName],
      ] as const) {
        if (!val?.trim()) {
          ctx.addIssue({ code: "custom", path: [field], message: "Required" });
        }
      }
    }

    // WhatsApp checkout needs a name and phone regardless of delivery
    // method — pickup orders don't otherwise collect these.
    if (isWhatsApp) {
      const req = [
        ["firstName", v.firstName],
        ["lastName", v.lastName],
        ["phone", v.phone],
      ] as const;

      for (const [field, val] of req) {
        if (!val?.trim()) {
          ctx.addIssue({ code: "custom", path: [field], message: "Required" });
        }
      }
    }
  });

/** A store's pickup point, as returned by /api/checkout/pickup. */
export interface PickupLocation {
  id: string;
  name: string;
  address1: string;
  address2: string | null;
  instructions: string | null;
  state: string;
}

/** A shipping option quoted for this checkout, as returned by
 *  /api/checkout/:checkoutId/shipping-options. Money fields come back as
 *  strings (numeric columns), so keep them `number | string` — typed as a
 *  number they'd pass straight into toLocaleString and lose the symbol. */
export interface CheckoutShippingOption {
  id: string;
  name: string;
  states: string[];
  area?: string;
  /** What the shopper pays: 0 when free delivery applies. */
  price: number | string;
  /** The price before any free-delivery rule — shown struck through. */
  basePrice?: number | string;
  isFree?: boolean;
  freeReason?: "threshold" | "discount_code" | null;
  /** Order total (after discounts) from which this option is free. */
  freeShippingThreshold?: number | string | null;
}

export type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export type DeliveryMethod = CheckoutFormValues["deliveryMethod"];
export type PaymentMethod = CheckoutFormValues["paymentMethod"];

export type CheckoutFormInstance = UseFormReturn<
  CheckoutFormValues,
  any,
  CheckoutFormValues
>;

/** A card payment as the backend sees it. The order exists only once it's "paid". */
export type CardPaymentStatus =
  | { state: "paid"; orderId: string }
  | { state: "received" }
  | { state: "pending" }
  | { state: "failed"; message: string | null };

/** The checkout in the shopper's currency, at the rate Stripe charges
 *  (backend checkout-card-payment quote). Minor units of `currency`. The
 *  total is the one charged; the parts are for display. */
export type CheckoutQuote = {
  currency: string;
  fxRate: number;
  subtotalMinor: number;
  shippingMinor: number;
  discountMinor: number;
  taxMinor: number;
  totalMinor: number;
  storeCurrency: string;
  storeTotalMinor: number;
  ratesUpdatedAt: string;
};
