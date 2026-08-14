"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, Search, Heart } from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { CartDrawer } from "@/features/cart/ui/cart-drawer";
import { useAppSelector } from "@/store/hooks";
import { selectWishlistCount } from "@/store/wishlistSlice";
import { HeaderSearch } from "./header-search";
import { AccountDropdown } from "./account-dropdown";

type Props = { config: StorefrontConfigV1 };

/**
 * lsahome's own header — a two-tier nav (top promo strip is rendered by
 * TopBar in header-composition.tsx, this is the main row) with a centered
 * logo-left, flat-link-row layout and a self-contained mobile menu. No
 * modave imports — only the shared cart feature (CartDrawer), which every
 * theme uses as-is since it carries real checkout logic, not UI.
 */
export function SiteHeader({ config }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const wishlistCount = useAppSelector(selectWishlistCount);

  const nav = config?.header?.nav;
  const logoUrl = config?.theme?.assets?.logoUrl;
  const storeName = config?.store?.name ?? "";

  if (!nav?.enabled) return null;

  const items = nav.items ?? [];
  const showSearch = nav.icons?.search ?? false;
  const showAccount = nav.icons?.account ?? false;
  const showWishlist = nav.icons?.wishlist ?? false;
  const showCart = nav.icons?.cart ?? false;

  return (
    <div className="mx-auto w-[95%] max-w-[88rem]">
      <div className="flex h-16 md:h-20 items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2">
          {logoUrl ? (
            <div className="relative h-9 w-32">
              <Image
                src={logoUrl}
                alt={storeName}
                fill
                className="object-contain object-left"
                priority
              />
            </div>
          ) : (
            <span className="font-heading text-lg font-semibold text-foreground">
              {storeName}
            </span>
          )}
        </Link>

        <nav className="hidden lg:flex items-center gap-7">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-base font-medium text-foreground hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3 md:gap-5">
          {showSearch ? (
            <button
              type="button"
              aria-label="Search"
              className="inline-flex text-foreground hover:text-primary"
              onClick={() => setSearchOpen((open) => !open)}
            >
              <Search className="h-5 w-5" />
            </button>
          ) : null}

          {showAccount ? <AccountDropdown /> : null}

          {showWishlist ? (
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative inline-flex text-foreground hover:text-primary"
            >
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 ? (
                <span className="absolute -right-1.5 -top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                  {wishlistCount}
                </span>
              ) : null}
            </Link>
          ) : null}

          {showCart ? <CartDrawer /> : null}

          <button
            type="button"
            className="inline-flex text-foreground lg:hidden"
            aria-label="Menu"
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? (
              <X className="h-6 w-6" />
            ) : (
              <Menu className="h-6 w-6" />
            )}
          </button>
        </div>
      </div>

      {searchOpen ? (
        <div className="border-t border-border py-4">
          <HeaderSearch onClose={() => setSearchOpen(false)} />
        </div>
      ) : null}

      {mobileOpen ? (
        <div className="border-t border-border py-6 lg:hidden">
          <nav className="flex flex-col gap-4">
            {items.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="border-b border-border py-2 text-sm font-medium tracking-wide text-foreground"
                onClick={() => setMobileOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </div>
  );
}
