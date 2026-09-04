"use client";

import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import {
  X,
  Package,
  Heart,
  Store,
  User,
  UserPlus,
  LogIn,
  LogOut,
} from "lucide-react";
import type { NavItem } from "@/config/types/header-types";
import {
  Sheet,
  SheetContent,
  SheetClose,
  SheetTitle,
  SheetDescription,
} from "@/shared/ui/sheet";

type MobileNavConfig = {
  items: NavItem[];
  extraLinks?: Array<{
    label: string;
    href: string;
    icon?: "account" | "wishlist" | "stores";
  }>;
  logoUrl?: string;
  storeName?: string;
};

const EXTRA_LINK_ICON = {
  account: Package,
  wishlist: Heart,
  stores: Store,
} as const;

/**
 * Venam's mobile menu — a single flat list, no drill-down.
 *
 * Venam's desktop nav has no mega panel, so there are no departments to
 * push into and no second level to render: every nav item is a link,
 * including one configured as `type: "mega"` (its sections are ignored
 * here exactly as they are on desktop). That keeps the mobile menu
 * honest — it shows the same destinations the desktop nav does.
 */
export function MobileNavDrawer({
  open,
  onClose,
  config,
}: {
  open: boolean;
  onClose: () => void;
  config: MobileNavConfig;
}) {
  const navigate = () => onClose();

  // The promo strip that carries account links on desktop is hidden below
  // lg, and venam's header has no account icon — so without these the
  // drawer would be the only place left to sign in, and it had nothing.
  const { data: session, status } = useSession();
  const isLoggedIn = status === "authenticated" && !!session;

  return (
    <Sheet open={open} onOpenChange={(next) => (next ? undefined : onClose())}>
      <SheetContent
        side="left"
        className="w-screen max-w-none gap-0 p-0 sm:max-w-none lg:hidden"
      >
        {/* Radix requires a Dialog title for a11y — visually hidden since
            the logo in the header row already communicates this. */}
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">
          Browse the store and account links
        </SheetDescription>

        <div className="flex h-20 shrink-0 items-center gap-3 border-b border-border px-4 pt-4">
          <SheetClose className="text-foreground">
            <X className="h-6 w-6" />
            <span className="sr-only">Close</span>
          </SheetClose>
          {config.logoUrl ? (
            <div className="relative h-8 w-28">
              <Image
                src={config.logoUrl}
                alt={config.storeName ?? ""}
                fill
                className="object-contain object-left"
              />
            </div>
          ) : (
            <span className="font-heading text-base font-semibold text-foreground">
              {config.storeName}
            </span>
          )}
        </div>

        <div className="flex-1 overflow-y-auto">
          <nav>
            {config.items.map((item) => (
              <Link
                key={`${item.label}-${item.href}`}
                href={item.href}
                onClick={navigate}
                className="flex items-center border-b border-border px-4 py-3.5 text-base font-medium text-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="border-t border-border">
            {isLoggedIn ? (
              <>
                <Link
                  href="/account"
                  onClick={navigate}
                  className="flex items-center gap-3 border-b border-border px-4 py-3 text-base font-medium text-foreground"
                >
                  <User className="h-4 w-4" />
                  My account
                </Link>
                <button
                  type="button"
                  onClick={async () => {
                    navigate();
                    // Client-side redirect so multi-tenant domains stay
                    // put — server-derived URLs break behind the proxy.
                    await signOut({ redirect: false });
                    window.location.assign("/");
                  }}
                  className="flex w-full items-center gap-3 border-b border-border px-4 py-3 text-left text-base font-medium text-foreground"
                >
                  <LogOut className="h-4 w-4" />
                  Sign out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/register"
                  onClick={navigate}
                  className="flex items-center gap-3 border-b border-border px-4 py-3 text-base font-medium text-foreground"
                >
                  <UserPlus className="h-4 w-4" />
                  Create account
                </Link>
                <Link
                  href="/login"
                  onClick={navigate}
                  className="flex items-center gap-3 border-b border-border px-4 py-3 text-base font-medium text-foreground"
                >
                  <LogIn className="h-4 w-4" />
                  Sign in
                </Link>
              </>
            )}
          </div>

          {config.extraLinks?.length ? (
            <div className="mt-2 border-t border-border">
              {config.extraLinks.map((link) => {
                const Icon = link.icon ? EXTRA_LINK_ICON[link.icon] : Package;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={navigate}
                    className="flex items-center gap-3 border-b border-border px-4 py-3 text-base font-medium text-foreground last:border-b-0"
                  >
                    <Icon className="h-4 w-4" />
                    {link.label}
                  </Link>
                );
              })}
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
