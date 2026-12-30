"use client";

import Link from "next/link";
import { Button } from "@/shared/ui/button";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { saveCookieChoice, useCookieChoice } from "../lib/cookie-choice";

/**
 * Asks before the store's analytics and ad tools start. Stays until it's
 * answered, without covering the page. Phones: above the themes' bottom
 * tab bars. Accept and Decline look alike on purpose: neither is pushed.
 */
export function CookieBanner({ privacyHref }: { privacyHref?: string }) {
  const hydrated = useHydrated();
  const choice = useCookieChoice();
  if (!hydrated || choice) return null;

  return (
    <section
      aria-label="Cookies"
      className="fixed inset-x-3 bottom-20 z-[45] rounded-lg border border-border bg-background p-4 text-foreground shadow-lg md:inset-x-auto md:bottom-6 md:left-6 md:max-w-sm"
    >
      <p className="text-sm">
        We&apos;d like to use cookies to see how the shop is used and which ads
        bring people here. The shop works the same either way.
        {privacyHref ? (
          <>
            {" "}
            <Link href={privacyHref} className="underline underline-offset-4">
              Privacy policy
            </Link>
          </>
        ) : null}
      </p>
      <div className="mt-3 flex gap-2">
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => saveCookieChoice("declined")}
        >
          Decline
        </Button>
        <Button
          type="button"
          variant="outline"
          className="flex-1"
          onClick={() => saveCookieChoice("accepted")}
        >
          Accept
        </Button>
      </div>
    </section>
  );
}
