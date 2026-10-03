// features/checkout/hooks/use-paystack-checkout.ts
"use client";

import { useCallback } from "react";

type PaystackTransaction = { trxref: string };
type PaystackPopupInstance = {
  resumeTransaction: (
    accessCode: string,
    options: {
      onSuccess: (transaction: PaystackTransaction) => void;
      onCancel: () => void;
      onError: (err: { message: string }) => void;
    },
  ) => void;
};

declare global {
  interface Window {
    PaystackPop?: new () => PaystackPopupInstance;
  }
}

/** What the backend says about a card payment; "pending" means ask again shortly. */
export type PaymentCheck = {
  state: "paid" | "received" | "pending" | "failed";
};

let scriptPromise: Promise<void> | null = null;

function loadPaystackScript(): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();
  if (window.PaystackPop) return Promise.resolve();
  if (scriptPromise) return scriptPromise;

  scriptPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://js.paystack.co/v2/inline.js";
    script.onload = () => resolve();
    script.onerror = () => {
      scriptPromise = null; // allow retry on next call
      reject(new Error("Failed to load Paystack checkout"));
    };
    document.body.appendChild(script);
  });

  return scriptPromise;
}

type CheckoutCallbacks<T extends PaymentCheck> = {
  /** The payment reached an answer: paid, received for the store to sort out, failed, or still pending after waiting. */
  onSettled: (result: T | { state: "pending" }) => void;
  /** The shopper closed the popup and no payment turned up. */
  onCancel?: () => void;
  onError?: (message: string) => void;
  /** Checking with the backend after the popup closed; lets the caller show a spinner. */
  onConfirming?: () => void;
};

const POLL_INTERVAL_MS = 3000;
// A shopper who closed the popup mid-transfer gets the order by email once
// the webhook or the background check finds the money; no need to hold them here.
const POLL_TIMEOUT_MS = 30 * 1000;

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Asks until the payment has an answer other than "pending", or time runs out. */
export async function waitForPayment<T extends PaymentCheck>(
  check: () => Promise<T>,
): Promise<T | { state: "pending" }> {
  const deadline = Date.now() + POLL_TIMEOUT_MS;
  while (Date.now() < deadline) {
    try {
      const result = await check();
      if (result.state !== "pending") return result;
    } catch {
      // a blip, not an answer — ask again
    }
    await sleep(POLL_INTERVAL_MS);
  }
  return { state: "pending" };
}

/** @param check asks the backend about a payment by reference; it confirms with Paystack and creates the order once paid. */
export function usePaystackCheckout<T extends PaymentCheck>(
  check: (reference: string) => Promise<T>,
) {
  const resumeCheckout = useCallback(
    async (
      accessCode: string,
      reference: string,
      callbacks: CheckoutCallbacks<T>,
    ) => {
      try {
        await loadPaystackScript();
      } catch (err) {
        callbacks.onError?.(
          err instanceof Error
            ? err.message
            : "Failed to load Paystack checkout",
        );
        return;
      }

      if (!window.PaystackPop) {
        callbacks.onError?.("Paystack checkout is unavailable right now.");
        return;
      }

      const popup = new window.PaystackPop();

      popup.resumeTransaction(accessCode, {
        onSuccess: async () => {
          // Paystack's inline.js success payload (trxref/reference) has
          // proven inconsistent — it returns Paystack's own internal
          // reference here, not the one we initialized the transaction
          // with. Use the reference we already know; it never changes.
          callbacks.onSettled(await waitForPayment(() => check(reference)));
        },
        onCancel: async () => {
          // Closing the popup doesn't say whether a transfer is still on its
          // way, so check briefly before calling it a cancellation.
          callbacks.onConfirming?.();
          const result = await waitForPayment(() => check(reference));
          if (result.state === "paid" || result.state === "received") {
            callbacks.onSettled(result);
          } else {
            callbacks.onCancel?.();
          }
        },
        onError: (err) => callbacks.onError?.(err.message),
      });
    },
    [check],
  );

  return { resumeCheckout };
}
