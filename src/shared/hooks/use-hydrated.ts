import { useSyncExternalStore } from "react";

// Never fires — the value is constant per environment, so no subscription
// is needed. useSyncExternalStore is used purely for its server/client
// snapshot split.
const noop = () => () => {};

/**
 * False during SSR and on the first client render, true afterwards.
 *
 * For UI whose state comes from localStorage (cart, wishlist, compare):
 * the server has no access to it, so rendering the real state on the
 * first client pass changes attributes React expects to match and trips
 * a hydration mismatch. Gate on this, then switch to the real value.
 *
 * Preferred over a useState + useEffect pair, which sets state during an
 * effect and triggers a cascading render.
 */
export function useHydrated() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
