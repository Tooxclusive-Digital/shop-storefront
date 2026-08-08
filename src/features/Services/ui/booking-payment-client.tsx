"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/shared/ui/button";
import { usePaymentMethods } from "@/features/checkout/hooks/use-payment-methods";
import { usePaystackCheckout } from "@/features/checkout/hooks/use-paystack-checkout";
import type { ApiGateway, ApiPaymentMethod } from "@/features/checkout/types/payment-methods.type";

async function verifyPaystack(reference: string) {
  const res = await fetch(`/api/paystack/verify/${reference}`);
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.verified) throw new Error("Not confirmed yet");
  return json;
}

type Props = {
  orderId: string;
  orderNumber: string;
  currency: string;
  amountDueMinor: number;
  serviceName: string;
  guestEmail: string;
  guestName: string;
  orderStatus: string;
};

// Booking-checkout is gateway-only (no bank transfer/cash/WhatsApp — a
// booking hold expires in 30 minutes, manual payment methods don't fit).
// Reuses the same Paystack inline.js flow and Stripe hosted-checkout
// redirect the product checkout already uses (both are order-agnostic at
// the API layer). Everything here is derived from real server-fetched
// order data (see the page component), not URL query params — the page
// is fully recoverable from just /booking-checkout/[orderId], even if
// the guest returns days later or on a different device.
export function BookingPaymentClient({
  orderId,
  orderNumber,
  currency,
  amountDueMinor,
  serviceName,
  guestEmail,
  orderStatus,
}: Props) {
  const router = useRouter();
  const params = useSearchParams();

  const { data, isLoading } = usePaymentMethods();
  const [isPaying, setIsPaying] = useState(false);
  const [status, setStatus] = useState<"idle" | "confirming" | "confirmed">(
    orderStatus === "paid" ? "confirmed" : "idle",
  );

  const { resumeCheckout } = usePaystackCheckout(verifyPaystack);

  // Stripe's hosted Checkout redirects back here with ?stripeSession=... —
  // same pattern as /order/[orderId] (there's no popup moment to verify
  // before navigating, unlike Paystack's inline flow).
  useEffect(() => {
    const sessionId = params.get("stripeSession");
    if (!sessionId) return;

    fetch(`/api/stripe/verify/${sessionId}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((json) => {
        if (json?.verified ?? json?.data?.verified) setStatus("confirmed");
      })
      .catch(() => null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const methods: ApiPaymentMethod[] = Array.isArray(
    (data as { methods?: ApiPaymentMethod[] })?.methods,
  )
    ? (data as { methods: ApiPaymentMethod[] }).methods
    : [];
  const gateways = methods.filter(
    (m): m is ApiGateway => m.method === "gateway",
  );

  const amountMajor = amountDueMinor / 100;
  const formattedAmount = new Intl.NumberFormat(undefined, {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(amountMajor);

  const payWithPaystack = async () => {
    setIsPaying(true);
    try {
      const res = await fetch("/api/paystack/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: guestEmail,
          amount: amountMajor,
          currency,
          reference: `${orderNumber}-${Date.now()}`,
          metadata: { orderId },
        }),
      });
      const json = await res.json().catch(() => null);
      const accessCode = json?.accessCode ?? json?.data?.accessCode;
      const reference = json?.reference ?? json?.data?.reference;

      if (!accessCode) {
        toast.error("Unable to start Paystack payment.");
        setIsPaying(false);
        return;
      }

      await resumeCheckout(accessCode, reference, {
        onSuccess: () => {
          setStatus("confirmed");
          toast.success("Payment confirmed — your booking is confirmed.");
        },
        onPendingConfirmation: () => setStatus("confirming"),
        onCancel: () => setIsPaying(false),
        onError: (message) => {
          toast.error(message);
          setIsPaying(false);
        },
      });
    } catch {
      toast.error("Unable to start Paystack payment.");
      setIsPaying(false);
    }
  };

  const payWithStripe = async () => {
    setIsPaying(true);
    try {
      const res = await fetch("/api/stripe/initialize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          amount: amountMajor,
          currency,
          reference: `${orderNumber}-${Date.now()}`,
          customerEmail: guestEmail,
          successUrl: `${window.location.origin}/booking-checkout/${orderId}?stripeSession={CHECKOUT_SESSION_ID}`,
          cancelUrl: window.location.href,
          productName: serviceName,
          metadata: { orderId },
        }),
      });
      const json = await res.json().catch(() => null);
      const checkoutUrl = json?.checkoutUrl ?? json?.data?.checkoutUrl;

      if (!checkoutUrl) {
        toast.error("Unable to start Stripe payment.");
        setIsPaying(false);
        return;
      }

      window.location.href = checkoutUrl;
    } catch {
      toast.error("Unable to start Stripe payment.");
      setIsPaying(false);
    }
  };

  if (status === "confirmed" || amountDueMinor <= 0) {
    return (
      <div className="mx-auto w-[95%] max-w-lg py-16 text-center">
        <h1 className="font-heading text-3xl md:text-4xl font-normal text-foreground">
          Booking confirmed
        </h1>
        <p className="mt-3 text-muted-foreground">
          {guestEmail
            ? `We've sent a confirmation to ${guestEmail}.`
            : "Your booking is fully paid."}
        </p>
        <Button variant="pill" className="mt-6" onClick={() => router.push("/")}>
          Back to home
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-[95%] max-w-lg py-12 md:py-16">
      <h1 className="font-heading text-3xl md:text-4xl font-normal text-foreground">
        Complete your booking
      </h1>
      <p className="mt-2 text-muted-foreground">
        {serviceName} — order {orderNumber}
      </p>

      <div className="mt-6 rounded-lg border p-4">
        <p className="text-sm text-muted-foreground">Amount due</p>
        <p className="text-2xl font-semibold text-primary">
          {formattedAmount}
        </p>
      </div>

      {status === "confirming" && (
        <p className="mt-4 text-sm text-muted-foreground">
          Still confirming your payment — this can take a moment.
        </p>
      )}

      {isLoading ? (
        <p className="mt-6 text-sm text-muted-foreground">
          Loading payment options…
        </p>
      ) : gateways.length === 0 ? (
        <p className="mt-6 text-sm text-muted-foreground">
          No online payment method is available for this store yet.
        </p>
      ) : !guestEmail ? (
        <p className="mt-6 text-sm text-destructive">
          We couldn&apos;t find contact details for this booking. Please
          contact us directly to complete payment.
        </p>
      ) : (
        <div className="mt-6 space-y-3">
          {gateways.map((g) => (
            <Button
              key={g.provider}
              variant="pill"
              className="w-full"
              disabled={isPaying}
              onClick={
                g.provider === "paystack" ? payWithPaystack : payWithStripe
              }
            >
              {isPaying
                ? "Starting payment…"
                : `Pay with ${g.provider === "paystack" ? "Paystack" : "Card"}`}
            </Button>
          ))}
        </div>
      )}
    </div>
  );
}
