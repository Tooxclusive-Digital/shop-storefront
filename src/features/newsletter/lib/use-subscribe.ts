"use client";

import { useCallback, useRef, useState } from "react";
import { storefrontAxios } from "@/shared/api/axios-storefront";
import { getStoreHostHeader } from "@/shared/api/storefront-headers";

export const SUBSCRIBED_KEY = "newsletter:subscribed:v1";

export type SubscribeStatus = "idle" | "loading" | "success" | "error";

/**
 * Newsletter signup, shared by the footer and the popup.
 *
 * Calls /api/mail/subscribe on the backend directly via storefrontAxios
 * with the store-host header, which is the path andrea already uses in
 * production. The Next proxy route at /api/mails/subscribe exists but
 * pointed at a non-existent "/api/mail/public/subscribe" — going direct
 * keeps every theme on one proven route.
 *
 * `source` is passed through so footer and popup signups stay
 * distinguishable in reporting.
 */
export function useSubscribe(source: string) {
  const [status, setStatus] = useState<SubscribeStatus>("idle");
  const [message, setMessage] = useState<string | null>(null);

  /**
   * Honeypot. Bots fill every field they find; a human never sees this
   * one, so any value in it means the submission is automated. Attach it
   * to a visually hidden input — see the footer for the markup.
   */
  const honeypotRef = useRef<HTMLInputElement | null>(null);

  const subscribe = useCallback(
    async (email: string) => {
      const trimmed = email.trim();
      // Deliberately loose: the backend is the authority on what it
      // accepts, and a strict client pattern rejects valid addresses.
      if (!trimmed || !trimmed.includes("@")) {
        setStatus("error");
        setMessage("Enter a valid email address.");
        return false;
      }

      // Silently succeed for bots: telling them they were caught just
      // tells them what to change.
      if (honeypotRef.current?.value?.trim()) {
        setStatus("success");
        setMessage("You're on the list.");
        return true;
      }

      setStatus("loading");
      setMessage(null);

      try {
        const res = await storefrontAxios.post(
          "/api/mail/subscribe",
          {
            email: trimmed,
            source,
            website: honeypotRef.current?.value ?? "",
          },
          { headers: { ...(await getStoreHostHeader()) } },
        );

        if (res.data?.ok === false) {
          throw new Error(res.data?.message || "Subscription failed");
        }

        try {
          window.localStorage.setItem(SUBSCRIBED_KEY, "1");
        } catch {
          // Private browsing can refuse writes; the signup still worked,
          // so this must not surface as a failure.
        }

        setStatus("success");
        setMessage("You're on the list.");
        return true;
      } catch (err) {
        const e = err as {
          response?: { data?: { message?: string; error?: string } };
        };
        setStatus("error");
        setMessage(
          e.response?.data?.message ??
            e.response?.data?.error ??
            "Something went wrong. Please try again.",
        );
        return false;
      }
    },
    [source],
  );

  return { subscribe, status, message, honeypotRef };
}
