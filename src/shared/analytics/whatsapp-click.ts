import { trackEvent } from "./track";

/**
 * Whether a link opens a WhatsApp chat with a number: the store's chat,
 * not "share this page on WhatsApp", which has no number and is left out.
 *   https://wa.me/2348012345678
 *   https://api.whatsapp.com/send?phone=2348012345678
 *   whatsapp://send?phone=2348012345678
 */
export function isWhatsAppChatUrl(href: string | null | undefined): boolean {
  if (!href) return false;
  let url: URL;
  try {
    url = new URL(href, "https://example.invalid");
  } catch {
    return false;
  }
  const host = url.hostname.toLowerCase();
  if (host === "wa.me" || host === "www.wa.me") {
    return /^\/\+?\d{6,}/.test(url.pathname);
  }
  if (
    url.protocol === "whatsapp:" ||
    host === "api.whatsapp.com" ||
    host === "web.whatsapp.com"
  ) {
    return /\d{6,}/.test(url.searchParams.get("phone") ?? "");
  }
  return false;
}

/**
 * A visitor went to the store's WhatsApp, for the website stats
 * (Analytics → WhatsApp). `via` says how: a link on the page, or the
 * floating chat button.
 */
export function trackWhatsAppClick(via: "link" | "chat_button") {
  if (typeof window === "undefined") return;
  trackEvent("whatsapp_click", {
    path: window.location.pathname + window.location.search,
    title: document.title || "",
    meta: { via },
  });
}
