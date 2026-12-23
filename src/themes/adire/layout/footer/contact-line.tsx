"use client";

import { useHydrated } from "@/shared/hooks/use-hydrated";

const EMAIL = /^([^\s@]+)@([^\s@]+\.[^\s@]+)$/;
const PHONE = /^\+?[\d\s().-]{7,}$/;

/**
 * One line of the shop's contact details: an email or phone number works
 * as a link, anything else is text.
 *
 * Some hosts rewrite email addresses in the page's HTML to hide them from
 * bots, which makes React throw the page away and draw it again. Written
 * in pieces, with its link added once the page is running, the address is
 * left alone.
 */
export function ContactLine({ line }: { line: string }) {
  const hydrated = useHydrated();
  const text = line.trim();

  const email = text.match(EMAIL);
  if (email) {
    return (
      <a
        href={hydrated ? `mailto:${text}` : undefined}
        className="break-words underline-offset-4 hover:underline"
      >
        {email[1]}
        {"@"}
        {email[2]}
      </a>
    );
  }

  if (PHONE.test(text) && text.replace(/\D/g, "").length >= 7) {
    return (
      <a
        href={`tel:${text.replace(/[^\d+]/g, "")}`}
        className="underline-offset-4 hover:underline"
      >
        {text}
      </a>
    );
  }

  return <>{line}</>;
}
