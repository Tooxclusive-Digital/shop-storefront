import type { StorefrontConfigV1 } from "@/config/types/types";

/**
 * The store's own square icon, shown beside replies from its team in the
 * chat, the way business chats show the company's avatar. The favicon set
 * (largest first), then the theme's favicon. Not the logo: a wide wordmark
 * in a 28px circle can't be read. Null: the chat's own team avatar.
 */
export function teamIconOf(config: StorefrontConfigV1): string | null {
  const favicon = config.seo?.favicon;
  return (
    favicon?.appleTouch ??
    favicon?.png ??
    favicon?.svg ??
    config.theme?.assets?.faviconUrl ??
    favicon?.ico ??
    null
  );
}
