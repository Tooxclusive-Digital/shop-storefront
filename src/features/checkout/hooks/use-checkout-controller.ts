/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useWatch } from "react-hook-form";
import { useRouter, useSearchParams } from "next/navigation";
import {
  savedCheckoutDetails,
  useCheckoutForm,
} from "@/features/checkout/config/checkout-form";
import type {
  CardPaymentStatus,
  CheckoutQuote,
  CheckoutShippingOption,
  PickupLocation,
} from "@/features/checkout/types/checkout";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useAppDispatch } from "@/store/hooks";
import { refreshCartAndHydrate } from "@/store/cart-refresh-thunk";
import { toast } from "sonner";
import {
  usePaystackCheckout,
  waitForPayment,
} from "@/features/checkout/hooks/use-paystack-checkout";
import { useMoney } from "@/shared/hooks/use-money";
import { useDisplayCurrency } from "@/features/display-currency/hooks/use-display-currency";
import {
  formatMinor,
  presentCheckout,
} from "@/features/display-currency/display-currency";

/**
 * ✅ IMPORTANT:
 * Throw a normalized error shape so FE can reliably read:
 * - statusCode / status
 * - message
 * - action
 */
async function fetchJson(url: string, init?: RequestInit) {
  const res = await fetch(url, { cache: "no-store", ...init });
  const data = await res.json().catch(() => null);

  if (!res.ok) {
    const err = {
      status: res.status,
      statusCode: data?.statusCode ?? data?.status ?? res.status,
      message: data?.message ?? data?.error?.message ?? res.statusText,
      action: data?.action ?? null,
      ...data,
    };
    throw err;
  }

  return data;
}

// ✅ Debounce helper
function useDebouncedValue<T>(value: T, ms: number) {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}

type NormalizedPayment = {
  paymentMethodType: "gateway" | "bank_transfer" | "cash" | "whatsapp";
  paymentProvider?: string | null;
};

function normalizePaymentMethod(raw: string): NormalizedPayment {
  const v = String(raw ?? "").trim();
  if (!v) return { paymentMethodType: "bank_transfer" };

  if (v.startsWith("gateway:")) {
    const provider = v.split(":")[1]?.trim() || null;
    return { paymentMethodType: "gateway", paymentProvider: provider };
  }
  if (v === "bank") return { paymentMethodType: "bank_transfer" };
  if (v === "cash") return { paymentMethodType: "cash" };
  if (v === "whatsapp") return { paymentMethodType: "whatsapp" };
  return { paymentMethodType: "bank_transfer" };
}

function isExpiredCheckout(err: any) {
  const statusCode = err?.statusCode ?? err?.status;
  const action = err?.action ?? err?.error?.action;
  const msg = String(err?.message ?? err?.error?.message ?? "").toLowerCase();

  // ✅ be tolerant: sometimes action is missing, message exists
  return (
    statusCode === 410 &&
    (action === "RECREATE_CHECKOUT" || msg.includes("checkout has expired"))
  );
}

function getErrMsg(err: any) {
  return (
    err?.error?.message ?? err?.message ?? err?.error ?? "Something went wrong"
  );
}

/**
 * The store's own subscription has lapsed, so the backend is refusing new
 * orders while leaving the catalogue browsable. Deliberately phrased for a
 * shopper — they have no idea the merchant has a billing state, and it
 * isn't their problem to solve.
 */
export const STORE_NOT_ACCEPTING_ORDERS = "STORE_NOT_ACCEPTING_ORDERS";

export function isStoreNotAcceptingOrders(err: any) {
  return (err?.error?.code ?? err?.code) === STORE_NOT_ACCEPTING_ORDERS;
}

/** The contact details a pickup order carries, omitting anything blank
 *  so an empty string never overwrites a value already on the record. */
function buildPickupContact(input: {
  email?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
}) {
  const contact: Record<string, string> = {};
  for (const [key, value] of Object.entries(input)) {
    const trimmed = value?.trim();
    if (trimmed) contact[key] = trimmed;
  }
  return Object.keys(contact).length ? contact : undefined;
}

export function useCheckoutController(checkoutId: string) {
  const router = useRouter();
  const form = useCheckoutForm();
  const qc = useQueryClient();
  const dispatch = useAppDispatch();
  const money = useMoney();

  // The checkout a card payment was started on; a refresh while paying can renew it.
  const payingCheckoutIdRef = useRef(checkoutId);
  const [isConfirmingPayment, setIsConfirmingPayment] = useState(false);

  const checkCardPayment = useCallback(
    (reference: string): Promise<CardPaymentStatus> =>
      fetchJson(
        `/api/checkout/${payingCheckoutIdRef.current}/paystack/status?reference=${encodeURIComponent(reference)}`,
      ),
    [],
  );

  const { resumeCheckout } = usePaystackCheckout(checkCardPayment);

  // The order only exists once Paystack has the money; until then this is still a checkout.
  const settleCardPayment = useCallback(
    (result: CardPaymentStatus) => {
      setIsConfirmingPayment(false);

      if (result.state === "paid") {
        dispatch(refreshCartAndHydrate());
        router.push(`/order/${result.orderId}`);
        return;
      }
      if (result.state === "received") {
        toast.success(
          "We've received your payment. The store will confirm your order and email you shortly.",
        );
        return;
      }
      if (result.state === "failed") {
        toast.error(
          result.message
            ? `Your payment didn't go through: ${result.message}`
            : "Your payment didn't go through. You can try again.",
        );
        return;
      }
      toast.info(
        "We're still confirming your payment. You'll get an email as soon as your order is placed.",
      );
    },
    [dispatch, router],
  );

  // ✅ stop auto-mutations while refreshing checkout
  const [isRefreshingCheckout, setIsRefreshingCheckout] = useState(false);

  // ✅ prevent refresh loops (only one refresh attempt per checkoutId)
  const refreshAttemptedRef = useRef<string | null>(null);

  // The store has stopped accepting orders (merchant's subscription
  // lapsed). Sticky rather than a toast — retrying won't help.
  const [storeNotAcceptingOrders, setStoreNotAcceptingOrders] = useState(false);

  // -----------------------------
  // Watch fields
  // -----------------------------
  const deliveryMethod = useWatch({
    control: form.control,
    name: "deliveryMethod",
  });

  const countryField = useWatch({ control: form.control, name: "country" });
  const stateField = useWatch({ control: form.control, name: "state" });
  const cityField = useWatch({ control: form.control, name: "city" });
  const address1Field = useWatch({ control: form.control, name: "address1" });
  const firstNameField = useWatch({ control: form.control, name: "firstName" });
  const lastNameField = useWatch({ control: form.control, name: "lastName" });
  const phoneField = useWatch({ control: form.control, name: "phone" });
  const email = form.getValues("email");
  const pickupState = useWatch({ control: form.control, name: "pickupState" });
  const pickupLocationId = useWatch({
    control: form.control,
    name: "pickupLocationId",
  });

  const paymentMethod = useWatch({
    control: form.control,
    name: "paymentMethod",
  }) as "bank" | "cash" | "whatsapp" | `gateway:${string}` | "" | undefined;

  const shippingOptionId = useWatch({
    control: form.control,
    name: "shippingOptionId",
  });

  // WhatsApp checkout doesn't reconcile a shipping fee against an online
  // payment, so it only needs the delivery method decided, not a priced
  // shipping option — matches the "no detailed address fields" simplification.
  const canCalculateShipping =
    deliveryMethod === "pickup" ||
    (deliveryMethod === "shipping" &&
      (paymentMethod === "whatsapp" || !!shippingOptionId?.trim()));

  // -----------------------------
  // Query: checkout
  // -----------------------------
  const checkoutQuery = useQuery({
    queryKey: ["checkout", checkoutId],
    enabled: !!checkoutId,
    queryFn: () => fetchJson(`/api/checkout/${checkoutId}`),
    staleTime: 0,
    refetchOnWindowFocus: true,
    retry: false, // ✅ don’t spam when 410
  });

  const checkout = checkoutQuery.data;
  const isLoading = checkoutQuery.isLoading;

  // Puts back what the shopper already gave this checkout — after a
  // refresh, or coming back to it later — instead of an empty form. Once
  // per checkout, and only into a form nobody has typed in yet, so it can
  // never overwrite what's being entered.
  const restoredFor = useRef<string | null>(null);
  useEffect(() => {
    if (!checkout?.id || restoredFor.current === checkout.id) return;
    restoredFor.current = checkout.id;

    const current = form.getValues();
    if (current.email || current.firstName || current.address1) return;

    const saved = savedCheckoutDetails(checkout);
    if (saved) form.reset({ ...current, ...saved });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkout?.id]);

  // -----------------------------
  // Query: the checkout in the shopper's currency
  // -----------------------------
  // Paying in another currency than the store's goes to SalesCenta on
  // Stripe. These are the amounts it charges, from the server, so the page
  // shows exactly what the card will be charged.
  const { active: payingIn } = useDisplayCurrency();
  const quoteQuery = useQuery<CheckoutQuote>({
    queryKey: [
      "checkout-quote",
      checkout?.id,
      payingIn?.code,
      checkout?.total,
      checkout?.subtotal,
      checkout?.shippingTotal,
      checkout?.discountTotal,
      checkout?.taxTotal,
    ],
    enabled: !!checkout?.id && !!payingIn,
    queryFn: () =>
      fetchJson(
        `/api/checkout/${checkout.id}/stripe/quote?currency=${encodeURIComponent(payingIn!.code)}`,
      ),
    staleTime: 60_000,
    retry: false,
  });
  const quote = payingIn ? quoteQuery.data : undefined;

  // -----------------------------
  // Query: pickup locations
  // -----------------------------
  // Fetched unfiltered — the ?state= param is optional and the store's
  // full set of pickup points is small. Having them all is what lets the
  // state dropdown be built from the merchant's real locations instead
  // of a hardcoded country list, and filtering client-side then costs no
  // extra request when the shopper changes state.
  const pickupLocationsQuery = useQuery({
    queryKey: ["pickupLocations"],
    enabled: deliveryMethod === "pickup",
    queryFn: () => fetchJson(`/api/checkout/pickup`),
    staleTime: 60_000,
  });

  const allPickupLocations = useMemo(
    () => (pickupLocationsQuery.data ?? []) as PickupLocation[],
    [pickupLocationsQuery.data],
  );

  // The states this store actually collects from, in the order the
  // merchant's locations give them.
  const pickupStates = useMemo(() => {
    const seen = new Set<string>();
    for (const loc of allPickupLocations) {
      const st = String(loc?.state ?? "").trim();
      if (st) seen.add(st);
    }
    return [...seen].sort();
  }, [allPickupLocations]);

  const pickupLocations = useMemo(
    () =>
      pickupState
        ? allPickupLocations.filter((l) => l.state === pickupState)
        : [],
    [allPickupLocations, pickupState],
  );

  // -----------------------------
  // Query: shipping options (debounced so free-text state doesn't fire on every keystroke)
  // -----------------------------
  const debouncedState = useDebouncedValue(stateField, 600);

  // Quoted per checkout: weight-priced options depend on what's in the
  // cart, and free-delivery thresholds on its total after discounts.
  const shippingOptionsQuery = useQuery({
    queryKey: ["shippingOptions", checkoutId, debouncedState],
    enabled:
      !!checkoutId &&
      deliveryMethod === "shipping" &&
      !!debouncedState?.trim(),
    queryFn: () =>
      fetchJson(
        `/api/checkout/${checkoutId}/shipping-options?state=${encodeURIComponent(debouncedState!)}`,
      ),
    staleTime: 60_000,
  });

  const shippingOptions: CheckoutShippingOption[] =
    shippingOptionsQuery.data?.data ?? shippingOptionsQuery.data ?? [];

  // -----------------------------
  // Refresh checkout helper
  // Expects POST /api/checkout/refresh { checkoutId } -> { checkoutId: newId } OR { id: newId } OR { data: { checkoutId|id } }
  // -----------------------------
  const refreshCheckout = async (oldCheckoutId: string) => {
    if (!oldCheckoutId) return null;

    // prevent infinite loop per id
    if (refreshAttemptedRef.current === oldCheckoutId) return null;
    refreshAttemptedRef.current = oldCheckoutId;

    setIsRefreshingCheckout(true);
    try {
      const refreshed = await fetchJson("/api/checkout/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ checkoutId: oldCheckoutId }),
      });

      const newId =
        refreshed?.checkoutId ??
        refreshed?.id ??
        refreshed?.data?.checkoutId ??
        refreshed?.data?.id ??
        null;

      if (!newId) throw new Error("Checkout refresh did not return an id");

      // clear stale caches
      qc.removeQueries({ queryKey: ["checkout", oldCheckoutId] });
      qc.removeQueries({ queryKey: ["checkout", newId] });

      toast.message("Checkout refreshed", {
        description: "Your session expired — we created a new checkout.",
      });

      router.replace(`/checkout/${newId}`);
      return newId;
    } catch (err: any) {
      toast.error(err?.message ?? "Unable to refresh checkout");
      return null;
    } finally {
      setIsRefreshingCheckout(false);
    }
  };

  // ✅ If the checkout GET fails with 410, refresh immediately
  useEffect(() => {
    const err: any = checkoutQuery.error;
    if (!err) return;
    if (!isExpiredCheckout(err)) return;
    if (!checkoutId) return;
    if (isRefreshingCheckout) return;

    refreshCheckout(checkoutId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [checkoutQuery.error, checkoutId, isRefreshingCheckout]);

  // -----------------------------
  // Mutation: discount code
  // -----------------------------
  const syncCheckoutAfterDiscount = async () => {
    if (!checkoutId) return;
    const updated = await fetchJson(`/api/checkout/${checkoutId}/sync`, {
      method: "POST",
    });
    qc.setQueryData(["checkout", checkoutId], updated);
    // A new order total can cross an option's free-delivery threshold,
    // and a free-shipping code makes every option free — re-quote.
    qc.invalidateQueries({ queryKey: ["shippingOptions", checkoutId] });
  };

  const applyDiscountCodeMutation = useMutation({
    mutationFn: (code: string) =>
      fetchJson("/api/cart/discount-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      }),
    onSuccess: async () => {
      await syncCheckoutAfterDiscount();
    },
    onError: async (err: any) => {
      if (isExpiredCheckout(err)) {
        await refreshCheckout(checkoutId);
        return;
      }
      toast.error(getErrMsg(err));
    },
  });

  const removeDiscountCodeMutation = useMutation({
    mutationFn: () =>
      fetchJson("/api/cart/discount-code", { method: "DELETE" }),
    onSuccess: async () => {
      await syncCheckoutAfterDiscount();
    },
    onError: async (err: any) => {
      toast.error(getErrMsg(err));
    },
  });

  // -----------------------------
  // Mutation: set shipping
  // -----------------------------
  const setShippingMutation = useMutation({
    mutationFn: (dto: any) =>
      fetchJson("/api/checkout/shipping", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
      }),

    onSuccess: (updated) => {
      qc.setQueryData(["checkout", checkoutId], updated);
      qc.invalidateQueries({ queryKey: ["checkout", checkoutId] });
    },

    onError: async (err: any) => {
      if (isExpiredCheckout(err)) {
        await refreshCheckout(checkoutId);
        return;
      }
      toast.error(getErrMsg(err));
    },
  });

  // -----------------------------
  // Mutation: set pickup
  // -----------------------------
  const setPickupMutation = useMutation({
    mutationFn: (dto: any) =>
      fetchJson("/api/checkout/pickup", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(dto),
      }),

    onSuccess: (updated) => {
      if (updated?.id) {
        qc.setQueryData(["checkout", checkoutId], updated);
      } else {
        qc.invalidateQueries({ queryKey: ["checkout", checkoutId] });
      }
    },

    onError: async (err: any) => {
      console.log("pickup error", err);
      if (isExpiredCheckout(err)) {
        await refreshCheckout(checkoutId);
        return;
      }
      toast.error(getErrMsg(err));
      console.log("[checkout.pickup] error:", err);
    },
  });

  // Auto-pickup update
  useEffect(() => {
    if (isRefreshingCheckout) return;
    if (!checkout?.id) return;
    if (deliveryMethod !== "pickup") return;
    if (!pickupLocationId) return;

    setPickupMutation.mutate({
      checkoutId: checkout.id,
      deliveryMethodType: "pickup",
      pickupLocationId,
      // Pickup orders don't collect a shipping address, so this blob is
      // the only place the customer's details reach the checkout record.
      // Email matters most — without it, order-confirmation emails have
      // nowhere to send — but the name is what the merchant needs to
      // hand the goods to the right person at the counter, and it was
      // being dropped: the admin order page showed a billing card with
      // an email and nothing else. Phone is optional at checkout, so it
      // is included only when given.
      billingAddress: buildPickupContact({
        email,
        firstName: firstNameField,
        lastName: lastNameField,
        phone: phoneField,
      }),
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    checkout?.id,
    deliveryMethod,
    pickupLocationId,
    isRefreshingCheckout,
    email,
    // The details modal is filled in after a pickup point is chosen, so
    // without these the mutation would have already fired with only an
    // email and never run again.
    firstNameField,
    lastNameField,
    phoneField,
  ]);

  // reset pickup location when state changes
  useEffect(() => {
    if (deliveryMethod !== "pickup") return;
    form.setValue("pickupLocationId", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pickupState, deliveryMethod]);

  const isCalculatingShipping = setShippingMutation.isPending;

  // Reset the shipping option when the shopper changes the state: options
  // are per state, so one picked for the old state may not apply. Not when
  // a state is filled in for the first time — there's no earlier pick to
  // undo, and clearing then threw away the option the restore above had
  // just put back. Switching delivery method keeps the pick too, so going
  // pickup → delivery returns to the option chosen before.
  const previousState = useRef(debouncedState);
  useEffect(() => {
    const previous = previousState.current;
    previousState.current = debouncedState;
    if (deliveryMethod !== "shipping") return;
    if (!previous?.trim() || previous === debouncedState) return;
    form.setValue("shippingOptionId", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debouncedState, deliveryMethod]);

  // A re-quote can drop the picked option (e.g. its weight bands no
  // longer cover the cart). The backend has already cleared it from the
  // checkout, so clear the radio too rather than leave a stale pick.
  useEffect(() => {
    if (deliveryMethod !== "shipping") return;
    if (!shippingOptionsQuery.isSuccess) return;
    if (!shippingOptionId?.trim()) return;
    if (shippingOptions.some((o) => o.id === shippingOptionId)) return;
    form.setValue("shippingOptionId", "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shippingOptionsQuery.isSuccess, shippingOptions, shippingOptionId, deliveryMethod]);

  // Fire setShipping when customer picks a shipping option
  useEffect(() => {
    if (isRefreshingCheckout) return;
    if (!checkout?.id) return;
    if (deliveryMethod !== "shipping") return;
    if (!shippingOptionId?.trim()) return;

    const v = form.getValues();

    setShippingMutation.mutate({
      checkoutId: checkout.id,
      deliveryMethodType: "shipping",
      countryCode: form.getValues("country") || "NG",
      shippingOptionId,
      shippingAddress: {
        firstName: v.firstName,
        lastName: v.lastName,
        address1: v.address1,
        address2: v.address2,
        city: v.city,
        state: v.state,
        postalCode: v.postalCode,
        phone: v.phone,
        country: v.country,
        email: v.email,
      },
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shippingOptionId, checkout?.id, deliveryMethod, isRefreshingCheckout]);

  // -----------------------------
  // Mutation: complete checkout
  // -----------------------------
  type CompleteCheckoutInput = {
    checkoutId: string;
    paymentMethod: "bank" | "cash" | "whatsapp" | `gateway:${string}`;
    customerName?: string;
    customerPhone?: string;
  };

  const completeMutation = useMutation({
    mutationFn: async ({
      checkoutId,
      paymentMethod,
      customerName,
      customerPhone,
    }: CompleteCheckoutInput) => {
      const normalized = normalizePaymentMethod(paymentMethod);

      return fetchJson("/api/checkout/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          checkoutId,
          ...normalized,
          ...(normalized.paymentMethodType === "whatsapp"
            ? { customerName, customerPhone }
            : {}),
        }),
      });
    },

    onSuccess: async (order: any, variables) => {
      const normalized = normalizePaymentMethod(variables.paymentMethod);

      dispatch(refreshCartAndHydrate());

      // WhatsApp -> hand off to wa.me (same-tab, immune to popup blockers)
      if (normalized.paymentMethodType === "whatsapp") {
        if (order?.whatsappUrl) {
          window.location.href = order.whatsappUrl;
        } else {
          toast.error("Unable to start WhatsApp checkout.");
          router.push(`/order/${order.id}`);
        }
        return;
      }

      // Bank transfer / cash -> pending page
      if (normalized.paymentMethodType !== "gateway") {
        router.push(`/order/${order.id}`);
        return;
      }

      // Unknown gateway fallback
      router.push(`/order/${order.id}`);
    },

    onError: async (err: any) => {
      if (isExpiredCheckout(err)) {
        console.log("[checkout.complete] expired checkout, refreshing...");
        await refreshCheckout(checkoutId);
        return;
      }
      // Not a transient failure the shopper can retry past — the store
      // itself has stopped taking orders, so surface it persistently
      // rather than as a toast that disappears.
      if (isStoreNotAcceptingOrders(err)) {
        setStoreNotAcceptingOrders(true);
        return;
      }
      toast.error(getErrMsg(err));
    },
  });

  const cardPaymentMutation = useMutation({
    mutationFn: async (id: string) => {
      const started = await fetchJson(`/api/checkout/${id}/paystack/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.getValues("email") }),
      });

      if (!started?.accessCode || !started?.reference) {
        throw new Error("Unable to start Paystack payment.");
      }
      payingCheckoutIdRef.current = started.checkoutId ?? id;

      await resumeCheckout(started.accessCode, started.reference, {
        onSettled: settleCardPayment,
        onConfirming: () => setIsConfirmingPayment(true),
        onCancel: () => {
          setIsConfirmingPayment(false);
          toast.info("Payment not completed. You can try again when you're ready.");
        },
        onError: (message) => {
          setIsConfirmingPayment(false);
          toast.error(message);
        },
      });
    },

    onError: async (err: any) => {
      if (isExpiredCheckout(err)) {
        await refreshCheckout(checkoutId);
        return;
      }
      if (isStoreNotAcceptingOrders(err)) {
        setStoreNotAcceptingOrders(true);
        return;
      }
      toast.error(getErrMsg(err) || "Unable to start Paystack payment.");
    },
  });

  // Paying SalesCenta in the shopper's currency: off to Stripe's own
  // checkout page. Stripe brings them back here with ?reference=, where the
  // return handler below confirms the payment and creates the order.
  const stripePaymentMutation = useMutation({
    mutationFn: async ({ id, currency }: { id: string; currency: string }) => {
      const started = await fetchJson(`/api/checkout/${id}/stripe/start`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: form.getValues("email"), currency }),
      });

      if (!started?.url) {
        throw new Error("Unable to start the card payment.");
      }
      window.location.href = started.url;
    },

    onError: async (err: any) => {
      if (isExpiredCheckout(err)) {
        await refreshCheckout(checkoutId);
        return;
      }
      if (isStoreNotAcceptingOrders(err)) {
        setStoreNotAcceptingOrders(true);
        return;
      }
      toast.error(getErrMsg(err) || "Unable to start the card payment.");
    },
  });

  // Paystack sends the shopper back here with ?reference= when its popup can't finish inline.
  // Stripe always does, once paid; the status check asks whichever provider the payment used.
  const searchParams = useSearchParams();
  const returnedReference =
    searchParams.get("reference") ?? searchParams.get("trxref");
  const handledReturnRef = useRef<string | null>(null);

  useEffect(() => {
    if (!returnedReference || handledReturnRef.current === returnedReference) {
      return;
    }
    handledReturnRef.current = returnedReference;
    payingCheckoutIdRef.current = checkoutId;
    setIsConfirmingPayment(true);
    void waitForPayment(() => checkCardPayment(returnedReference)).then(
      settleCardPayment,
    );
  }, [returnedReference, checkoutId, checkCardPayment, settleCardPayment]);

  const isSubmitting =
    completeMutation.isPending ||
    cardPaymentMutation.isPending ||
    stripePaymentMutation.isPending ||
    isConfirmingPayment;

  // -----------------------------
  // Derived values
  // -----------------------------
  const items = checkout?.items ?? [];
  const subtotal = Number(checkout?.subtotal ?? 0);
  const shippingTotal = Number(checkout?.shippingTotal ?? 0);
  const discountTotal = Number(checkout?.discountTotal ?? 0);
  const taxTotal = Number(checkout?.taxTotal ?? 0);
  // The fallback has to include tax too, or a checkout that hasn't
  // returned a total yet quietly under-quotes the customer.
  // The checkout record keeps the last delivery option's charge until the
  // backend re-prices it: after switching to pickup (until a pickup point
  // is chosen), or after a new state cleared the pick. The summary shows
  // no delivery price then ("Total (excl. shipping)" or no shipping line
  // at all), so the total must leave that charge out too, or it doesn't
  // add up. Display only: the amount charged is priced by the backend.
  const noDeliveryPrice = deliveryMethod === "pickup" || !canCalculateShipping;
  const staleShipping = noDeliveryPrice ? shippingTotal : 0;
  const total =
    Number(
      checkout?.total ?? subtotal + shippingTotal + taxTotal - discountTotal,
    ) - staleShipping;
  const appliedDiscountCodeId = checkout?.appliedDiscountCodeId ?? null;

  // In the shopper's currency when they aren't paying in the store's: the
  // server's quote once it's in; until then the same sums done here, at the
  // same rate (.99 prices per line, shipping to .99, discount rounded down).
  const presented = payingIn
    ? (quote ??
      presentCheckout(
        { subtotal, shippingTotal, discountTotal, taxTotal, total },
        items.map((it: any) => ({
          unitPrice: it.unitPrice ?? 0,
          quantity: Number(it.quantity ?? 0),
        })),
        payingIn,
      ))
    : null;
  const shown = (minor: number) => formatMinor(minor, payingIn!.code);

  const formattedSubtotal = presented
    ? shown(presented.subtotalMinor)
    : money(subtotal);
  // Set by the backend when the option's free-delivery threshold was met
  // or a free-shipping code applied — "Free" reads better than ₦0.00.
  const shippingIsFree =
    deliveryMethod === "shipping" &&
    shippingTotal === 0 &&
    !!checkout?.shippingQuote?.rateSnapshot?.freeReason;

  const formattedShipping =
    deliveryMethod === "pickup"
      ? null
      : shippingIsFree
        ? "Free"
        : presented
          ? shown(presented.shippingMinor)
          : money(shippingTotal);
  const formattedDiscount =
    discountTotal > 0
      ? presented
        ? shown(presented.discountMinor)
        : money(discountTotal)
      : null;
  // Null when there is no tax, so the summary can omit the row entirely
  // rather than show a "₦0.00" line to every store that charges none.
  const formattedTax =
    taxTotal > 0
      ? presented
        ? shown(presented.taxMinor)
        : money(taxTotal)
      : null;
  const formattedTotal = presented
    ? shown(
        presented.totalMinor -
          (noDeliveryPrice ? presented.shippingMinor : 0),
      )
    : money(total);

  const onSubmit = async () => {
    if (!checkout?.id) return;

    if (deliveryMethod === "pickup" && !pickupLocationId) {
      form.setError("pickupLocationId" as any, {
        message: "Select a pickup point",
      });
      return;
    }

    if (
      deliveryMethod === "shipping" &&
      paymentMethod !== "whatsapp" &&
      !shippingOptionId?.trim()
    ) {
      form.setError("shippingOptionId" as any, {
        message: "Select a shipping option",
      });
      return;
    }

    if (!paymentMethod) {
      form.setError("paymentMethod" as any, {
        message: "Select a payment method",
      });
      return;
    }

    const normalized = normalizePaymentMethod(paymentMethod);

    if (
      normalized.paymentMethodType === "gateway" &&
      !normalized.paymentProvider
    ) {
      form.setError("paymentMethod" as any, {
        message: "Select a gateway provider",
      });
      return;
    }

    const v = form.getValues();

    if (normalized.paymentMethodType === "whatsapp") {
      if (!v.firstName?.trim() || !v.lastName?.trim()) {
        form.setError("firstName" as any, { message: "Required" });
        return;
      }
      if (!v.phone?.trim()) {
        form.setError("phone" as any, { message: "Required" });
        return;
      }
    }

    // Not paying in the store's currency: by card to SalesCenta on Stripe.
    if (payingIn) {
      await stripePaymentMutation
        .mutateAsync({ id: checkout.id, currency: payingIn.code })
        .catch(() => undefined);
      return;
    }

    if (
      normalized.paymentMethodType === "gateway" &&
      normalized.paymentProvider === "paystack"
    ) {
      await cardPaymentMutation.mutateAsync(checkout.id).catch(() => undefined);
      return;
    }

    await completeMutation.mutateAsync({
      checkoutId: checkout.id,
      paymentMethod,
      ...(normalized.paymentMethodType === "whatsapp"
        ? {
            customerName: `${v.firstName ?? ""} ${v.lastName ?? ""}`.trim(),
            customerPhone: v.phone,
          }
        : {}),
    });
  };

  return {
    form,
    items,
    checkout,

    // states
    isLoading,
    isSubmitting,
    storeNotAcceptingOrders,

    // derived
    deliveryMethod,
    canCalculateShipping,
    isCalculatingShipping,

    // formatted
    formattedSubtotal,
    formattedShipping,
    formattedDiscount,
    formattedTax,
    formattedTotal,

    // discount code
    appliedDiscountCodeId,
    applyDiscountCode: applyDiscountCodeMutation.mutateAsync,
    isApplyingDiscountCode: applyDiscountCodeMutation.isPending,
    removeDiscountCode: removeDiscountCodeMutation.mutateAsync,
    isRemovingDiscountCode: removeDiscountCodeMutation.isPending,

    // actions
    onSubmit,

    // optional: expose for UI
    error: checkoutQuery.error,
    refetch: checkoutQuery.refetch,

    pickupLocations,
    pickupStates,
    isLoadingPickupLocations: pickupLocationsQuery.isLoading,

    shippingOptions,
    isLoadingShippingOptions: shippingOptionsQuery.isLoading,
    isSettingShipping: setShippingMutation.isPending,

    isSettingPickup: setPickupMutation.isPending,

    // useful flags
    isRefreshingCheckout,
  };
}
