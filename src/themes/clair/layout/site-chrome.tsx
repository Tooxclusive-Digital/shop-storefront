"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { SiteHeader } from "./site-header";
import { Footer } from "./footer";
import { CheckoutHeader } from "@/features/checkout/ui/checkout-header";
import { CheckoutFooter } from "@/features/checkout/ui/checkout-footer";
import { WhatsAppIcon, storeWhatsAppUrl } from "./whatsapp";

// Same checkout-path carve-out as modave (see modave/layout/site-chrome.tsx).
function isCheckoutPath(pathname: string | null) {
  return (
    !!pathname &&
    (pathname.startsWith("/checkout") || pathname.startsWith("/pay"))
  );
}

// A service page has its own booking card, and the account and cart are
// about something else: the bar would only be in the way there.
function showsBookBar(pathname: string | null) {
  if (!pathname) return false;
  if (/^\/services\/[^/]+/.test(pathname)) return false;
  return !/^\/(checkout|pay|cart|account|login|register)(\/|$)/.test(pathname);
}

export function SiteHeaderSwitch({ config }: { config: StorefrontConfigV1 }) {
  const pathname = usePathname();
  return isCheckoutPath(pathname) ? (
    <CheckoutHeader config={config} />
  ) : (
    <SiteHeader config={config} />
  );
}

/**
 * On a phone, booking is always a thumb away: WhatsApp (when the store
 * has a number) and Book an appointment, pinned to the bottom. A spacer
 * the bar's height keeps it off the footer's last line.
 */
function PhoneBookBar({ config }: { config: StorefrontConfigV1 }) {
  const whatsappUrl = storeWhatsAppUrl(config);
  return (
    <>
      {/* The store assistant's button sits above this bar on a phone,
          not on it (store-chat.tsx reads the variable). */}
      <style>{`@media (max-width: 767px) { :root { --sf-chat-fab-bottom: 6rem; } }`}</style>
      <div className="h-21 md:hidden" aria-hidden="true" />
      <div className="fixed inset-x-0 bottom-0 z-40 flex gap-2.5 border-t border-border bg-background px-4 pt-3 pb-5 md:hidden">
        {whatsappUrl ? (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noreferrer"
            aria-label="Message us on WhatsApp"
            className="inline-flex size-13 shrink-0 items-center justify-center rounded-[var(--radius-button,10px)] border border-border"
          >
            <WhatsAppIcon className="size-5.5" />
          </a>
        ) : null}
        <Link
          href="/services"
          className="inline-flex h-13 flex-1 items-center justify-center rounded-[var(--radius-button,10px)] bg-primary text-base font-semibold text-primary-foreground"
        >
          Book an appointment
        </Link>
      </div>
    </>
  );
}

export function SiteFooterSwitch({ config }: { config: StorefrontConfigV1 }) {
  const pathname = usePathname();
  if (isCheckoutPath(pathname)) return <CheckoutFooter config={config} />;
  return (
    <>
      <Footer config={config} footer={config.footer} />
      {showsBookBar(pathname) ? <PhoneBookBar config={config} /> : null}
    </>
  );
}
