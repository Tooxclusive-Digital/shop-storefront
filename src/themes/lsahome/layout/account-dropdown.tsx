"use client";

import { useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { User, UserPlus, LogIn, Heart, Store, LogOut } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/shared/ui/dropdown-menu";
import { useAppSelector } from "@/store/hooks";

export function AccountDropdown() {
  const [open, setOpen] = useState(false);
  const { data: session } = useSession();

  const navRules = useAppSelector((s) => s.runtimeConfig.ui.account.headerNav);

  const isLoggedIn = !!session;

  return (
    <DropdownMenu open={open} onOpenChange={setOpen}>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Account"
          className="inline-flex h-10 w-10 cursor-pointer items-center justify-center text-foreground hover:text-primary"
          onMouseEnter={() => setOpen(true)}
          onMouseLeave={() => setOpen(false)}
        >
          <User className="h-5 w-5" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        className="w-52 space-y-1 rounded-none border-muted py-3"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        {isLoggedIn ? (
          <>
            <DropdownMenuLabel>Welcome Back!</DropdownMenuLabel>

            <DropdownMenuItem asChild>
              <Link href="/account" className="flex items-center gap-2">
                <User className="h-4 w-4" />
                My Account
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={async () => {
                // redirect client-side so multi-tenant domains stay put —
                // server-derived URLs break behind the proxy
                await signOut({ redirect: false });
                window.location.assign("/");
              }}
            >
              <div className="flex items-center gap-2">
                <LogOut className="h-4 w-4" />
                Sign out
              </div>
            </DropdownMenuItem>
          </>
        ) : (
          <>
            <DropdownMenuItem asChild>
              <Link href="/register" className="flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                Create account
              </Link>
            </DropdownMenuItem>

            <DropdownMenuItem asChild>
              <Link href="/login" className="flex items-center gap-2">
                <LogIn className="h-4 w-4" />
                Sign in
              </Link>
            </DropdownMenuItem>
          </>
        )}

        {navRules.showWishlistIcon && (
          <DropdownMenuItem asChild>
            <Link href="/wishlist" className="flex items-center gap-2">
              <Heart className="h-4 w-4" />
              Wishlist
            </Link>
          </DropdownMenuItem>
        )}

        {navRules.showOurStoresIcon && (
          <DropdownMenuItem asChild>
            <Link href="/pages/our-stores" className="flex items-center gap-2">
              <Store className="h-4 w-4" />
              Our stores
            </Link>
          </DropdownMenuItem>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
