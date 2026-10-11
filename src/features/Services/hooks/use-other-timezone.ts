"use client";

import { useSyncExternalStore } from "react";

// A browser's timezone doesn't change under a page, so there's nothing to
// subscribe to; the server has none to offer.
const noSubscription = () => () => {};
const browserZone = () => Intl.DateTimeFormat().resolvedOptions().timeZone;
const noZone = () => null;

/**
 * Whether the guest's browser is in another timezone than the studio's,
 * so the times can say whose they are. Known in the browser only.
 */
export function useOtherTimezone(timeZone?: string) {
  const guestZone = useSyncExternalStore(noSubscription, browserZone, noZone);
  return !!timeZone && !!guestZone && guestZone !== timeZone;
}
