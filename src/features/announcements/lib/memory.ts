import { trackEvent } from "@/shared/analytics/track";
import { SUBSCRIBED_KEY } from "@/features/newsletter/lib/use-subscribe";
import { ANNOUNCEMENT_EVENTS } from "./announcements";

/**
 * What the browser remembers about announcements. Storage that can't be
 * used (a private window, blocked site data) counts as "seen": better no
 * popup than one on every page for someone we can't remember.
 */
const SEEN_PREFIX = "sf-announcement:seen:";
/** One popup a visit, whichever it was. */
const SHOWN_KEY = "sf-announcement:shown";
const VIEWED_PREFIX = "sf-announcement:viewed:";

/** Closed, or acted on: that announcement doesn't show again. */
export function seen(id: string): boolean {
  try {
    return window.localStorage.getItem(SEEN_PREFIX + id) === "1";
  } catch {
    return true;
  }
}

export function markSeen(id: string) {
  try {
    window.localStorage.setItem(SEEN_PREFIX + id, "1");
  } catch {}
}

export function shownThisVisit(): boolean {
  try {
    return window.sessionStorage.getItem(SHOWN_KEY) === "1";
  } catch {
    return true;
  }
}

export function markShownThisVisit() {
  try {
    window.sessionStorage.setItem(SHOWN_KEY, "1");
  } catch {}
}

/** Already on the email list: no sign-up popups. */
export function subscribed(): boolean {
  try {
    return window.localStorage.getItem(SUBSCRIBED_KEY) === "1";
  } catch {
    return true;
  }
}

/** A top bar message counts one view a visit. */
export function firstViewThisVisit(id: string): boolean {
  try {
    if (window.sessionStorage.getItem(VIEWED_PREFIX + id) === "1") return false;
    window.sessionStorage.setItem(VIEWED_PREFIX + id, "1");
    return true;
  } catch {
    return false;
  }
}

export function trackAnnouncement(
  what: keyof typeof ANNOUNCEMENT_EVENTS,
  announcementId: string,
) {
  if (typeof window === "undefined") return;
  const send = () =>
    trackEvent(ANNOUNCEMENT_EVENTS[what], {
      path: window.location.pathname + window.location.search,
      title: document.title || "",
      meta: { announcementId },
    });
  whenTagReady(send);
}

/**
 * The analytics tag loads after the page, and trackEvent drops what comes
 * before it: a top bar's view is counted as the page appears. Wait for the
 * tag, a few seconds at most.
 */
function whenTagReady(fn: () => void, tries = 20) {
  const tag = (window as { __sfAnalytics?: { track?: unknown } })
    .__sfAnalytics;
  if (tag?.track) return fn();
  if (tries > 0) window.setTimeout(() => whenTagReady(fn, tries - 1), 500);
}
