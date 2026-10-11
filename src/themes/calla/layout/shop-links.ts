import type { StorefrontConfigV1 } from "@/config/types/types";

const SHOP_PATH = /^\/(shop|collections|products)(\/|\?|$)/;

/**
 * A booking business that sells nothing yet would send people to an empty
 * shop: leave its links out. Only when the backend says so (an older one
 * doesn't), so a store's links are never hidden by mistake.
 */
export function withoutEmptyShop<T extends { href?: string }>(
  links: T[],
  config: StorefrontConfigV1 | undefined,
): T[] {
  if (config?.meta?.hasProducts !== false) return links;
  return links.filter((l) => !(l.href && SHOP_PATH.test(l.href)));
}
