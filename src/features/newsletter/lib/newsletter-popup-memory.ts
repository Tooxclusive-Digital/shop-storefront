import { SUBSCRIBED_KEY } from "./use-subscribe";

/**
 * What the browser remembers about the email sign-up popup. The
 * announcement layer (features/announcements) decides when it opens; these
 * say whether it may.
 */
const DISMISSED_KEY = "newsletter:popup:dismissed:v1";
const NEVER_KEY = "newsletter:popup:never:v1";
const DISMISS_DAYS = 30;

function read(key: string): string | null {
  return window.localStorage.getItem(key);
}

/**
 * Closed in the last 30 days, "Don't show this again", or already
 * subscribed. Storage that can't be read (private browsing) counts as
 * closed, rather than showing it on every page to someone we can't
 * remember.
 */
export function newsletterPopupSuppressed(): boolean {
  try {
    if (read(SUBSCRIBED_KEY) === "1") return true;
    if (read(NEVER_KEY) === "1") return true;
    const at = Number(read(DISMISSED_KEY));
    return (
      Number.isFinite(at) &&
      at > 0 &&
      Date.now() - at < DISMISS_DAYS * 24 * 60 * 60 * 1000
    );
  } catch {
    return true;
  }
}

/**
 * `permanent` comes from the "Don't show this again" checkbox. A plain
 * close keeps it away for 30 days.
 */
export function dismissNewsletterPopup(permanent = false) {
  try {
    if (permanent) window.localStorage.setItem(NEVER_KEY, "1");
    window.localStorage.setItem(DISMISSED_KEY, String(Date.now()));
  } catch {}
}
