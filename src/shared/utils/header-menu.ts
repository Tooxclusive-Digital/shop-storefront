import type { NavItem } from "@/config/types/header-types";

/** The four pages a merchant can toggle off from the customiser. */
export type HeaderMenuFlags = {
  shop?: boolean;
  blog?: boolean;
  about?: boolean;
  contact?: boolean;
};

/**
 * Should this nav item be shown, given the store's `ui.headerMenu` flags?
 *
 * Home is always shown. Shop / Blog / About / Contact are gated by their
 * flag; anything else a merchant has added is left alone.
 *
 * Deliberately tolerant about how a page is identified, since nav items
 * are merchant-authored: "shop" might be /shop, /products or
 * /collections, and "about" might be /about or /about-us.
 *
 * Lives here rather than in a theme because every theme needs it —
 * modave and andrea each carried their own byte-identical copy under a
 * different name, and venam shipped without one at all, so toggling a
 * page off in the customiser did nothing on a venam storefront.
 */
export function isNavItemAllowed(
  item: { label: string; href: string },
  ui?: HeaderMenuFlags,
): boolean {
  const label = (item.label ?? "").trim().toLowerCase();
  const href = (item.href ?? "").trim().toLowerCase();

  const isHome = label === "home" || href === "/";
  if (isHome) return true;

  // No flags configured: show everything, matching pre-flag behaviour.
  if (!ui) return true;

  const isShop =
    label === "shop" ||
    href === "/shop" ||
    href.startsWith("/shop/") ||
    href.startsWith("/products") ||
    href.startsWith("/collections");
  const isBlog =
    label === "blog" || href === "/blog" || href.startsWith("/blog/");
  const isContact =
    label === "contact" ||
    href === "/contact" ||
    href.startsWith("/contact") ||
    href.includes("/contact-");
  const isAbout =
    label === "about" ||
    label === "about us" ||
    href === "/about" ||
    href === "/about-us" ||
    href.startsWith("/about");

  // Default to showing unless a flag is explicitly false, so a partially
  // populated headerMenu doesn't hide pages the merchant never toggled.
  if (isShop) return ui.shop !== false;
  if (isBlog) return ui.blog !== false;
  if (isContact) return ui.contact !== false;
  if (isAbout) return ui.about !== false;

  // Anything the merchant added themselves.
  return true;
}

/** Convenience wrapper for the common case of filtering a whole menu. */
export function filterNavItems(
  items: NavItem[] | undefined,
  ui?: HeaderMenuFlags,
): NavItem[] {
  return (items ?? []).filter((item) => isNavItemAllowed(item, ui));
}
