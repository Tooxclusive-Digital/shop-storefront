// src/features/checkout/config/checkout-form.ts
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  CheckoutFormInstance,
  CheckoutFormValues,
  checkoutSchema,
} from "@/features/checkout/types/checkout";

export const checkoutDefaultValues: CheckoutFormValues = {
  email: "",
  marketingOptIn: false,
  firstName: "",
  lastName: "",
  address1: "",
  address2: "",
  city: "",
  state: "",
  postalCode: "",
  phone: "",
  country: "NG",
  // Delivery by default. It was left empty while the choice was a pair of
  // radio cards that expanded a form beneath them — defaulting there hid
  // pickup behind an already-open address form. As a segmented toggle
  // both options are visible at once, so a default costs nothing and
  // saves the majority case a click.
  deliveryMethod: "shipping",
  paymentMethod: "paystack",
  pickupState: "",
  shippingOptionId: "",
};

export function useCheckoutForm(): CheckoutFormInstance {
  return useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: checkoutDefaultValues,
  });
}

/**
 * What the shopper already gave this checkout, as form values, or null when
 * there is nothing to put back.
 *
 * Read from the checkout record: once a delivery option is set, the address
 * and email are saved to it as they're typed, and once a pickup point is
 * set, the contact details are saved as its billing address. Used to refill
 * the form after a refresh, or when the shopper comes back to the checkout
 * later.
 */
type SavedContact = {
  email?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
};

/** The parts of a checkout record that hold what the shopper entered. */
export type CheckoutSavedFields = {
  deliveryMethodType?: string | null;
  pickupLocationId?: string | null;
  email?: string | null;
  billingAddress?: SavedContact | null;
  shippingAddress?:
    | (SavedContact & {
        address1?: string | null;
        address2?: string | null;
        city?: string | null;
        state?: string | null;
        postalCode?: string | null;
        country?: string | null;
      })
    | null;
  shippingQuote?: { shippingOptionId?: string | null } | null;
};

export function savedCheckoutDetails(
  checkout: CheckoutSavedFields | null | undefined,
): Partial<CheckoutFormValues> | null {
  if (!checkout) return null;

  if (checkout.deliveryMethodType === "pickup") {
    const contact = checkout.billingAddress ?? {};
    const email = contact.email ?? checkout.email ?? "";
    if (!email && !contact.firstName) return null;
    return {
      deliveryMethod: "pickup",
      // Its state is filled in from the location once those load.
      pickupLocationId: checkout.pickupLocationId ?? "",
      email,
      firstName: contact.firstName ?? "",
      lastName: contact.lastName ?? "",
      phone: contact.phone ?? "",
    };
  }

  const address = checkout.shippingAddress;
  if (!address) {
    return checkout.email ? { email: checkout.email } : null;
  }
  return {
    deliveryMethod: "shipping",
    email: address.email ?? checkout.email ?? "",
    firstName: address.firstName ?? "",
    lastName: address.lastName ?? "",
    phone: address.phone ?? "",
    address1: address.address1 ?? "",
    address2: address.address2 ?? "",
    city: address.city ?? "",
    state: address.state ?? "",
    postalCode: address.postalCode ?? "",
    country: address.country || "NG",
    shippingOptionId: checkout.shippingQuote?.shippingOptionId ?? "",
  };
}
