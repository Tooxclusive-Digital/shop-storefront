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
