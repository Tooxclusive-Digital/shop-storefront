"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { Menu, X, Search, User } from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { CartDrawer } from "@/features/cart/ui/cart-drawer";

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
  const nav = config?.header?.nav;
  const logoUrl = config?.theme?.assets?.logoUrl;
  const storeName = config?.store?.name ?? "";

  if (!nav?.enabled) return null;

  const items = nav.items ?? [];
  const showSearch = nav.icons?.search ?? false;
  const showAccount = nav.icons?.account ?? false;
  const showCart = nav.icons?.cart ?? false;

  return (
    <div className="mx-auto w-[95%] max-w-7xl">
      <div className="flex h-16 md:h-20 items-center justify-between gap-4">
        <button
          type="button"
          className="md:hidden"
          aria-label="Open menu"
          onClick={() => setMobileOpen(true)}
        >
          <Menu className="h-6 w-6 text-foreground" />
        </button>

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

        <nav className="hidden md:flex items-center gap-7">
          {items.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-foreground hover:text-primary"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          {showSearch ? (
            <button
              type="button"
              aria-label="Search"
              className="hidden md:inline-flex text-foreground hover:text-primary"
            >
              <Search className="h-5 w-5" />
            </button>
          ) : null}

          {showAccount ? (
            <button
              type="button"
              aria-label="Account"
              className="hidden md:inline-flex text-foreground hover:text-primary"
            >
              <User className="h-5 w-5" />
            </button>
          ) : null}

          {showCart ? <CartDrawer /> : null}
        </div>
      </div>

      {mobileOpen ? (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-black/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute left-0 top-0 h-full w-4/5 max-w-xs bg-background p-6">
            <div className="flex items-center justify-between">
              <span className="font-heading text-lg font-semibold text-foreground">
                {storeName}
              </span>
              <button
                type="button"
                aria-label="Close menu"
                onClick={() => setMobileOpen(false)}
              >
                <X className="h-5 w-5 text-foreground" />
              </button>
            </div>

            <nav className="mt-8 flex flex-col gap-5">
              {items.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-base font-medium text-foreground"
                  onClick={() => setMobileOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </nav>
          </div>
        </div>
      ) : null}
    </div>
  );
}
