"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, Heart, ShoppingBag } from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { CartDrawer } from "@/features/cart/ui/cart-drawer";
import { useAppSelector } from "@/store/hooks";
import { selectWishlistCount } from "@/store/wishlistSlice";
import { HeaderSearch } from "./header-search";
import { AccountDropdown } from "./account-dropdown";
import { DesktopNav } from "./desktop-nav";
import { MobileNavDrawer } from "./mobile-nav-drawer";

type Props = { config: StorefrontConfigV1 };

/**
 * lsahome's own header — the sticky nav row (the promo strip above it is
 * rendered separately by HeaderComposition, in normal document flow, so
 * it scrolls away rather than staying pinned) with a centered logo-left,
 * flat-link-row layout and a self-contained mobile menu. No modave
 * imports — only the shared cart feature (CartDrawer), which every theme
 * uses as-is since it carries real checkout logic, not UI.
 */
export function SiteHeader({ config }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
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
      <div className="flex h-12 md:h-14 items-center gap-4">
        <Link href="/" className="flex shrink-0 items-center gap-2">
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

        <DesktopNav items={items} specialItems={nav.specialItems} />

        {showSearch ? (
          <div className="ml-auto hidden lg:block lg:w-76 xl:w-84">
            <HeaderSearch />
          </div>
        ) : null}

        {/* No gap: each icon's own hit box (36–40px around a 20–24px
            glyph) already spaces them ~16px apart. A gap on top made the
            icons read as three separate controls. */}
        <div className="ml-auto flex items-center lg:ml-0">
          {showAccount ? <AccountDropdown /> : null}

          {showWishlist ? (
            <Link
              href="/wishlist"
              aria-label="Wishlist"
              className="relative inline-flex h-9 w-9 items-center justify-center text-foreground hover:text-primary"
            >
              <Heart className="h-5 w-5" />
              {wishlistCount > 0 ? (
                <span className="absolute right-0 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
                  {wishlistCount}
                </span>
              ) : null}
            </Link>
          ) : null}

          {/* A lucide bag rather than the shared cart glyph, so it matches
              the account and wishlist icons beside it in style, size and
              hover. Badge sits on the bag's corner, like the wishlist's. */}
          {showCart ? (
            <CartDrawer
              icon={ShoppingBag}
              iconClassName="size-5"
              triggerClassName="h-9 w-9 rounded-none text-foreground hover:bg-transparent hover:text-primary"
              badgeClassName="right-0 top-0.5"
            />
          ) : null}

          <button
            type="button"
            className="inline-flex h-9 w-9 cursor-pointer items-center justify-center text-foreground lg:hidden"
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

      {showSearch ? (
        <div className="-mx-2 border-t border-border px-2 py-4 lg:hidden">
          <HeaderSearch />
        </div>
      ) : null}

      <MobileNavDrawer
        open={mobileOpen}
        onClose={() => setMobileOpen(false)}
        config={{
          items,
          extraLinks: nav.mobile?.extraLinks,
          logoUrl,
          storeName,
        }}
      />
    </div>
  );
}
