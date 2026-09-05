"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { User, LogOut } from "lucide-react";

/**
 * Account links for the promo strip's right column — where lsahome had a
 * hardcoded "Our Stores" link.
 *
 * Signed out, this is the store's front door: "Create account" and
 * "Sign in" as plain text, which reads faster than a person icon a
 * shopper has to click to discover. Signed in, it swaps to the account
 * link and a sign-out, so the strip always reflects who's browsing.
 *
 * Venam's header drops the account dropdown entirely in favour of this —
 * one place for identity, not two.
 */
export function TopBarAccount() {
  const { data: session, status } = useSession();

  // `loading` renders as signed-out rather than as a spinner or a gap:
  // the strip is one line tall, and swapping its height mid-load shifts
  // the whole page. The links are correct for a visitor either way.
  const isLoggedIn = status === "authenticated" && !!session;

  const linkClass =
    "font-medium underline-offset-4 transition-opacity hover:underline hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-current/50";

  if (isLoggedIn) {
    const name =
      session.user?.name?.split(" ")[0] ?? session.user?.email ?? "Account";

    return (
      <div className="flex items-center gap-3">
        <Link
          href="/account"
          className={`flex items-center gap-1.5 ${linkClass}`}
        >
          <User className="h-3.5 w-3.5" aria-hidden />
          <span className="max-w-32 truncate">{name}</span>
        </Link>

        <span aria-hidden className="opacity-40">
          |
        </span>

        <button
          type="button"
          onClick={async () => {
            // Redirect client-side so multi-tenant domains stay put —
            // server-derived URLs break behind the proxy. Same reasoning
            // as the account dropdown this replaces.
            await signOut({ redirect: false });
            window.location.assign("/");
          }}
          className={`flex cursor-pointer items-center gap-1.5 ${linkClass}`}
        >
          <LogOut className="h-3.5 w-3.5" aria-hidden />
          Sign out
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <Link href="/register" className={linkClass}>
        Create account
      </Link>

      <span aria-hidden className="opacity-40">
        |
      </span>

      <Link href="/login" className={linkClass}>
        Sign in
      </Link>
    </div>
  );
}
