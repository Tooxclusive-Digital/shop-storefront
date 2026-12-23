"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Heart,
  House,
  LayoutGrid,
  Search,
  ShoppingBag,
  User,
  type LucideIcon,
} from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { selectCartCount } from "@/store/cartSlice";
import { useAppSelector } from "@/store/hooks";
import { isProductPath } from "../../lib/pages";
import { CartCount, cartLabel, useOpenCart } from "./cart-button";
import type { MenuCategory, MenuItem } from "./menu";
import { MenuSheet } from "./menu-sheet";
import { SEARCH_FIELD } from "./search-box";

type Tab = {
  label: string;
  Icon: LucideIcon;
  here: boolean;
  href?: string;
  onClick?: () => void;
  name?: string;
  cart?: boolean;
};

/**
 * The menu on a phone: five places at the bottom of the screen, where a
 * thumb reaches. A product's own page gives the space to its buy bar.
 */
export function TabBar({
  config,
  items,
  categories,
}: {
  config: StorefrontConfigV1;
  items: MenuItem[];
  categories: MenuCategory[];
}) {
  const pathname = usePathname() ?? "/";
  const [browsing, setBrowsing] = useState(false);
  const openCart = useOpenCart();
  const count = useAppSelector(selectCartCount);
  const icons = config.header?.nav?.icons;

  const search = () => {
    const field = document.getElementById(SEARCH_FIELD);
    window.scrollTo({ top: 0 });
    field?.focus({ preventScroll: true });
  };

  const tabs: Tab[] = [
    { label: "Home", Icon: House, here: pathname === "/", href: "/" },
    {
      label: "Categories",
      Icon: LayoutGrid,
      here: pathname.startsWith("/collections") || pathname === "/shop",
      onClick: () => setBrowsing(true),
    },
    ...(icons?.search === false || config.header?.nav?.enabled === false
      ? []
      : [
          {
            label: "Search",
            Icon: Search,
            here: pathname === "/search",
            onClick: search,
          },
        ]),
    icons?.wishlist
      ? {
          label: "Saved",
          Icon: Heart,
          here: pathname === "/wishlist",
          href: "/wishlist",
        }
      : {
          label: "Account",
          Icon: User,
          here: /^\/(account|login|register)/.test(pathname),
          href: "/account",
        },
    ...(icons?.cart === false
      ? []
      : [
          {
            label: "Cart",
            Icon: ShoppingBag,
            here: pathname === "/cart",
            onClick: openCart,
            name: cartLabel(count),
            cart: true,
          },
        ]),
  ];

  const look = (here: boolean) =>
    `relative flex h-16 w-full cursor-pointer flex-col items-center justify-center gap-[3px] text-[13px] leading-[1.35] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current ${
      here
        ? "font-bold text-(color:--brand-ink) dark:text-foreground"
        : "font-medium"
    }`;

  return (
    <>
      <MenuSheet
        open={browsing}
        onOpenChange={setBrowsing}
        config={config}
        items={items}
        categories={categories}
      />
      {isProductPath(pathname) ? null : (
        <nav
          aria-label="Main"
          className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background pb-[env(safe-area-inset-bottom)] text-foreground lg:hidden"
        >
          {/* Keeps the shop's chat button above the bar. */}
          <style>{`@media (max-width: 63.99rem) { :root { --sf-chat-fab-bottom: 5rem; } }`}</style>
          <ul className="flex">
            {tabs.map(({ label, Icon, here, href, onClick, name, cart }) => {
              const inside = (
                <>
                  <Icon
                    className="size-[22px]"
                    strokeWidth={here ? 2.2 : 1.7}
                    aria-hidden
                  />
                  {label}
                  {cart ? (
                    <CartCount className="top-1.5 left-1/2 ml-[5px]" />
                  ) : null}
                </>
              );
              return (
                <li key={label} className="min-w-0 flex-1">
                  {href ? (
                    <Link
                      href={href}
                      aria-current={here ? "page" : undefined}
                      className={look(here)}
                    >
                      {inside}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      onClick={onClick}
                      aria-label={name}
                      className={look(here)}
                    >
                      {inside}
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </>
  );
}
