"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, Heart } from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { CartDrawer } from "@/features/cart/ui/cart-drawer";
import { DisplayCurrencySelector } from "@/features/display-currency/ui/display-currency-selector";
import { useAppSelector } from "@/store/hooks";
import { selectWishlistCount } from "@/store/wishlistSlice";
import { filterNavItems } from "@/shared/utils/header-menu";
import { HeaderSearch } from "./header-search";
import { DesktopNav } from "./desktop-nav";
import { MobileNavDrawer } from "./mobile-nav-drawer";

type Props = { config: StorefrontConfigV1 };

/**
 * Venam's header — logo left, a flat link row, and an always-visible
 * search field. The search is the point of difference from modave, which
 * hides the same capability behind an icon that swaps out the whole
 * header row; here it's persistent, so a shopper never has to discover
 * it. Everything reads from the shared config.header.nav, so a store can
 * move between themes without reconfiguring its menu.
 *
 * All components under venam/ are its own — nothing is imported from
 * another theme, so changing venam can never alter modave or lsahome.
 * The shared imports are CartDrawer, which carries real checkout logic
 * rather than theme UI, and DisplayCurrencySelector, for the same reason.
 */
export function SiteHeader({ config }: Props) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const wishlistCount = useAppSelector(selectWishlistCount);

  const nav = config?.header?.nav;
  const logoUrl = config?.theme?.assets?.logoUrl;
  const storeName = config?.store?.name ?? "";

  if (!nav?.enabled) return null;

  // Respects the customiser's page toggles (ui.headerMenu). Without this
  // a merchant could switch Shop or Blog off and the venam nav would keep
  // linking to it.
  const items = filterNavItems(nav.items, config?.ui?.headerMenu);
  const showSearch = nav.icons?.search ?? false;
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

        <DesktopNav items={items} />

        {showSearch ? (
          <div className="ml-auto hidden lg:block lg:w-76 xl:w-84">
            <HeaderSearch />
          </div>
        ) : null}

        {/* No account icon here: venam puts identity in the promo strip
            above (TopBarAccount) rather than behind a dropdown, so there
            is one place to sign in, not two. */}
        <div className="ml-auto flex items-center gap-3 md:gap-5 lg:ml-0">
          {/* Renders nothing unless the store offers display currencies.
              Styled like venam's other header links: no hover fill. */}
          <DisplayCurrencySelector className="h-auto px-0 hover:bg-transparent hover:text-primary" />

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
