"use client";

import { useCallback, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import type { AnnouncementV1 } from "@/config/types/announcements.types";
import type { NewsletterPopupConfigV1 } from "@/config/types/pages/Newsletter/newsletter-popup.types";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { NewsletterPopup } from "@/features/newsletter/ui/newsletter-popup";
import {
  dismissNewsletterPopup,
  newsletterPopupSuppressed,
} from "@/features/newsletter/lib/newsletter-popup-memory";
import { isQuietPath, isRunning, matchesPage } from "../lib/announcements";
import {
  firstViewThisVisit,
  markSeen,
  markShownThisVisit,
  seen,
  shownThisVisit,
  subscribed,
  trackAnnouncement,
} from "../lib/memory";
import { OfferPopup } from "./offer-popup";
import { AnnouncementCard } from "./announcement-card";

/** An offer opens this long after the page, or at the first scroll. */
const OFFER_AFTER_MS = 4_000;
const PHONE = "(max-width: 639px)";
/** A theme's own email popup (LSA Home's), from before announcements. */
const THEME_NEWSLETTER_ID = "theme-newsletter";

type Pick = { a: AnnouncementV1; themeNewsletter: boolean };
type Shown = Pick & { phone: boolean };

function themeNewsletterAnnouncement(
  config: NewsletterPopupConfigV1,
): AnnouncementV1 {
  return {
    id: THEME_NEWSLETTER_ID,
    kind: "emails",
    enabled: true,
    title: config.title ?? "Join our list",
    message: config.description,
    button: config.ctaLabel ? { label: config.ctaLabel, href: "" } : undefined,
    createdAt: new Date(0).toISOString(),
  };
}

/**
 * The popup for this page, if any: an offer first, then an email sign-up.
 * One a visit, each announcement once per shopper, never on checkout,
 * cart, payment, account or policy pages.
 */
function choose(
  announcements: AnnouncementV1[],
  themeNewsletter: NewsletterPopupConfigV1 | undefined,
  pathname: string,
): Pick | null {
  if (isQuietPath(pathname) || shownThisVisit()) return null;
  const now = new Date();
  const popups = announcements.filter(
    (a) =>
      a.kind !== "bar" &&
      isRunning(a, now) &&
      matchesPage(a, pathname) &&
      !seen(a.id),
  );

  const offer = popups.find((a) => a.kind === "offer");
  if (offer) return { a: offer, themeNewsletter: false };
  if (subscribed()) return null;

  const emails = popups.find((a) => a.kind === "emails");
  if (emails) return { a: emails, themeNewsletter: false };

  // The theme's own sign-up popup, while the store has none of its own.
  const hasEmails = announcements.some((a) => a.kind === "emails");
  if (
    !hasEmails &&
    themeNewsletter?.enabled === true &&
    !newsletterPopupSuppressed()
  ) {
    return {
      a: themeNewsletterAnnouncement(themeNewsletter),
      themeNewsletter: true,
    };
  }
  return null;
}

/**
 * Storefront announcements (workspace/docs/storefront-announcements/plan.md):
 * mounted once in the root layout, it opens the page's popup when its
 * moment comes, counts views and clicks, and counts clicks on top bar
 * messages wherever a theme draws them (data-announcement-id).
 *
 * On a phone a popup is a card at the bottom of the screen
 * (AnnouncementCard); on a computer or tablet, a popup in the middle.
 */
export function AnnouncementLayer({
  announcements,
  themeNewsletter,
  logoUrl,
  storeName,
}: {
  /** The running ones; the server leaves out the rest. */
  announcements: AnnouncementV1[];
  themeNewsletter?: NewsletterPopupConfigV1;
  logoUrl?: string;
  storeName?: string;
}) {
  const pathname = usePathname();
  const hydrated = useHydrated();
  const [shown, setShown] = useState<Shown | null>(null);

  // The popup's moment: an offer a few seconds in or at the first
  // scroll; an email sign-up halfway down the page or on the way out
  // (scroll or exit intent, as the newsletter popup always did).
  useEffect(() => {
    if (!hydrated || shown || !pathname) return;
    const pick = choose(announcements, themeNewsletter, pathname);
    if (!pick) return;

    let done = false;
    const open = () => {
      if (done || shownThisVisit()) return;
      done = true;
      markShownThisVisit();
      setShown({
        ...pick,
        phone: !!window.matchMedia?.(PHONE).matches,
      });
      if (!pick.themeNewsletter) trackAnnouncement("view", pick.a.id);
    };

    if (pick.a.kind === "offer") {
      const timer = window.setTimeout(open, OFFER_AFTER_MS);
      const onScroll = () => {
        if (window.scrollY > 40) open();
      };
      window.addEventListener("scroll", onScroll, { passive: true });
      return () => {
        window.clearTimeout(timer);
        window.removeEventListener("scroll", onScroll);
      };
    }

    const threshold = pick.themeNewsletter
      ? (themeNewsletter?.scrollThreshold ?? 0.5)
      : 0.5;
    const onScroll = () => {
      const height =
        document.documentElement.scrollHeight - window.innerHeight;
      // A page too short to scroll waits for exit intent instead.
      if (height > 0 && window.scrollY / height >= threshold) open();
    };
    const onMouseOut = (e: MouseEvent) => {
      if (e.relatedTarget === null && e.clientY <= 0) open();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("mouseout", onMouseOut);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("mouseout", onMouseOut);
    };
  }, [hydrated, shown, pathname, announcements, themeNewsletter]);

  // Top bar messages: a view a visit, and clicks on their links in any
  // theme's bar.
  useEffect(() => {
    if (!hydrated || !pathname || isQuietPath(pathname)) return;
    for (const a of announcements) {
      if (a.kind === "bar" && firstViewThisVisit(a.id)) {
        trackAnnouncement("view", a.id);
      }
    }
  }, [hydrated, pathname, announcements]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const el = (e.target as Element | null)?.closest?.(
        "[data-announcement-id]",
      );
      const id = el?.getAttribute("data-announcement-id");
      if (id) trackAnnouncement("click", id);
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  const close = useCallback(
    (permanent = false) => {
      if (!shown) return;
      if (shown.themeNewsletter) dismissNewsletterPopup(permanent);
      else markSeen(shown.a.id);
      setShown(null);
    },
    [shown],
  );

  if (!shown) return null;
  const { a, phone } = shown;
  const id = a.id;

  // An offer's button leaves the page; a sign-up stays to say thanks.
  const onAction = () => {
    if (!shown.themeNewsletter) trackAnnouncement("click", id);
    if (a.kind === "offer") close();
    else if (shown.themeNewsletter) dismissNewsletterPopup(true);
    else markSeen(id);
  };
  const onCopy = () => trackAnnouncement("copy", id);

  if (phone) {
    return (
      <AnnouncementCard
        announcement={a}
        onClose={() => close()}
        onAction={onAction}
        onCopy={onCopy}
      />
    );
  }

  if (a.kind === "emails") {
    return (
      <NewsletterPopup
        open
        config={
          shown.themeNewsletter && themeNewsletter
            ? themeNewsletter
            : {
                enabled: true,
                title: a.title,
                description: a.message,
                ctaLabel: a.button?.label?.trim() || undefined,
                image: a.image,
              }
        }
        logoUrl={logoUrl}
        storeName={storeName}
        onSubscribed={onAction}
        onClose={close}
      />
    );
  }

  return (
    <OfferPopup
      announcement={a}
      onClose={() => close()}
      onAction={onAction}
      onCopy={onCopy}
    />
  );
}
