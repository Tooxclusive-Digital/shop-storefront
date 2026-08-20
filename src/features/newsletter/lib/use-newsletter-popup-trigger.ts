"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { SUBSCRIBED_KEY } from "./use-subscribe";

const DISMISSED_KEY = "newsletter:popup:dismissed:v1";
const DISMISS_DAYS = 30;

/** Routes where a discount offer is unwelcome or actively harmful. */
const SUPPRESSED_PREFIXES = [
  // Never interrupt someone who is already buying.
  "/checkout",
  "/cart",
  "/pay",
  // They have already given us their email.
  "/account",
  "/login",
  "/register",
  // Someone reading a refund policy may have a problem; an offer lands badly.
  "/policies",
];

function isSuppressedPath(pathname: string | null) {
  if (!pathname) return false;
  return SUPPRESSED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
}

function hasRecentDismissal() {
  try {
    const raw = window.localStorage.getItem(DISMISSED_KEY);
    if (!raw) return false;
    const at = Number(raw);
    if (!Number.isFinite(at)) return false;
    return Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000;
  } catch {
    // Private browsing can refuse reads. Treat that as "dismissed" rather
    // than showing the popup on every page to someone we cannot remember.
    return true;
  }
}

function hasSubscribed() {
  try {
    return window.localStorage.getItem(SUBSCRIBED_KEY) === "1";
  } catch {
    return true;
  }
}

const NEVER_KEY = "newsletter:popup:never:v1";

function hasOptedOut() {
  try {
    return window.localStorage.getItem(NEVER_KEY) === "1";
  } catch {
    return true;
  }
}

/**
 * `permanent` comes from the "Don't show this again" checkbox. A plain
 * close records a 30-day suppression instead — dismissal is already a
 * signal, the checkbox is for someone who wants it gone for good.
 */
export function dismissNewsletterPopup(permanent = false) {
  try {
    if (permanent) window.localStorage.setItem(NEVER_KEY, "1");
    window.localStorage.setItem(DISMISSED_KEY, String(Date.now()));
  } catch {}
}

/**
 * Decides when the newsletter popup may open.
 *
 * Two triggers, both signalling genuine engagement rather than elapsed
 * time: scrolling halfway down a page, or moving the cursor toward the
 * browser chrome to leave. A pure timer is worse — five seconds of
 * reading and five seconds of a mis-click look identical.
 *
 * Returns false forever once dismissed, subscribed, or on a suppressed
 * route; the caller renders nothing in that case.
 */
export function useNewsletterPopupTrigger({
  enabled = true,
  scrollThreshold = 0.5,
}: {
  enabled?: boolean;
  /** Fraction of the page scrolled before the popup may open. */
  scrollThreshold?: number;
} = {}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [dismissedThisSession, setDismissedThisSession] = useState(false);

  // useHydrated rather than setState-in-effect: localStorage is unreadable
  // on the server, so the check has to wait for the client — but doing it
  // by setting state in an effect triggers a cascading render.
  const hydrated = useHydrated();

  const armed =
    hydrated &&
    enabled &&
    !dismissedThisSession &&
    !isSuppressedPath(pathname) &&
    !hasRecentDismissal() &&
    !hasOptedOut() &&
    !hasSubscribed();

  useEffect(() => {
    if (!armed || open) return;

    const onScroll = () => {
      const scrolled = window.scrollY;
      const height = document.documentElement.scrollHeight - window.innerHeight;
      // A page too short to scroll cannot meet a depth threshold, so it
      // relies on exit intent alone rather than opening immediately.
      if (height <= 0) return;
      if (scrolled / height >= scrollThreshold) setOpen(true);
    };

    const onMouseOut = (e: MouseEvent) => {
      // Only a genuine exit toward the browser chrome: relatedTarget is
      // null when the pointer leaves the document entirely, and clientY
      // <= 0 rules out leaving via the sides or bottom.
      if (e.relatedTarget === null && e.clientY <= 0) setOpen(true);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onMouseOut);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseout", onMouseOut);
    };
  }, [armed, open, scrollThreshold]);

  const close = (permanent = false) => {
    dismissNewsletterPopup(permanent);
    setOpen(false);
    // Belt and braces: hasRecentDismissal() already covers this, but a
    // failed localStorage write (private browsing) would otherwise let
    // the popup re-arm on the next scroll.
    setDismissedThisSession(true);
  };

  return { open, close, setOpen };
}
