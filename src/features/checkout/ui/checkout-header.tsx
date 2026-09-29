"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import Image from "next/image";
import { HiLockClosed } from "react-icons/hi";
import { BsCart3 } from "react-icons/bs";
import { ShoppingBag } from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { useAppSelector } from "@/store/hooks";
import { selectCartCount } from "@/store/cartSlice";
import { cn } from "@/lib/utils";

type CartGlyph = {
  Icon: ComponentType<{ className?: string }>;
  badgeClassName: string;
};

// The checkout is shared by every theme, so its cart icon follows the
// store's own header: lsahome swapped the cart for a bag (with the badge
// sat on its corner), the rest keep the cart. Read from config.meta rather
// than the hydrated store so the first render already has the right one.
const DEFAULT_CART: CartGlyph = {
  Icon: BsCart3,
  badgeClassName: "-right-1 -top-1",
};
const CART_BY_THEME: Record<string, CartGlyph> = {
  lsahome: { Icon: ShoppingBag, badgeClassName: "right-0 top-0" },
};

export function CheckoutHeader({ config }: { config: StorefrontConfigV1 }) {
  const logoUrl = config?.theme?.assets?.logoUrl;
  const storeName = config?.store?.name ?? "";
  const cartCount = useAppSelector(selectCartCount);
  const { Icon: CartIcon, badgeClassName } =
    CART_BY_THEME[config?.meta?.themeKey ?? ""] ?? DEFAULT_CART;

  return (
    <header className="border-b">
      {/* Three columns so the logo sits dead centre whatever is either
          side of it: the secure-checkout note left (hidden on phones,
          where its column simply stays empty), the cart right. */}
      <div className="mx-auto grid w-full max-w-7xl grid-cols-3 items-center px-4 py-3 md:px-10">
        <div className="hidden items-center gap-1.5 justify-self-start text-xs font-medium text-muted-foreground sm:flex">
          <HiLockClosed className="h-3.5 w-3.5" />
          <span>Secure checkout</span>
        </div>

        <Link
          href="/"
          className="col-start-2 inline-flex items-center gap-2.5 justify-self-center"
        >
          {logoUrl && (
            <Image
              src={logoUrl}
              alt={storeName}
              width={28}
              height={28}
              className="size-7 rounded-full object-contain"
              priority
            />
          )}
          <span className="text-sm font-medium">{storeName}</span>
        </Link>

        <Link
          href="/cart"
          aria-label="Cart"
          className="relative col-start-3 flex size-8 items-center justify-center justify-self-end rounded-md transition hover:bg-muted"
        >
          <CartIcon className="size-4.5" />
          {cartCount > 0 && (
            <span
              className={cn(
                "absolute inline-flex min-h-4 min-w-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground",
                badgeClassName,
              )}
            >
              {cartCount}
            </span>
          )}
        </Link>
      </div>
    </header>
  );
}
