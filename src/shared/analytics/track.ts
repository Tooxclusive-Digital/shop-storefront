/* eslint-disable @typescript-eslint/no-explicit-any */
// Safe wrapper around the internal analytics tag (loaded by
// AnalyticsTagLoader). No-ops when the tag isn't present.
export function trackEvent(
  event:
    | "add_to_cart"
    | "begin_checkout"
    | "purchase"
    | "whatsapp_click"
    | "announcement_view"
    | "announcement_click"
    | "announcement_code_copy",
  extra?: Record<string, any>,
) {
  try {
    if (typeof window === "undefined") return;
    window.__sfAnalytics?.track?.(event, extra ?? {});
  } catch {
    // analytics must never break the shopping flow
  }
}

/**
 * The analytics tag loads after the page, and trackEvent drops what comes
 * before it. For something that happens as the page appears: wait for the
 * tag, a few seconds at most.
 */
export function whenTagReady(fn: () => void, tries = 20) {
  if (typeof window === "undefined") return;
  if (window.__sfAnalytics?.track) return fn();
  if (tries > 0) window.setTimeout(() => whenTagReady(fn, tries - 1), 500);
}
