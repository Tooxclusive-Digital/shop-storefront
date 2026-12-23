"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, LockKeyhole } from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { Logo } from "../layout/logo";

/** The logo, the way back to the bag, and nothing else to wander to. */
export function CheckoutHeader({
  config,
  back = "Back to your bag",
}: {
  config: StorefrontConfigV1;
  /** What the way back is called: the theme's word for the bag. */
  back?: string;
}) {
  // A payment link has no bag behind it.
  const hasBag = usePathname()?.startsWith("/checkout");

  return (
    <header className="border-b border-border bg-background text-[16px] text-foreground lg:text-[17px]">
      <div className="mx-auto grid h-15 w-full max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 md:px-10 lg:h-20">
        {hasBag ? (
          <Link
            href="/cart"
            aria-label={back}
            className="-ml-2 inline-flex min-h-11 items-center gap-1 justify-self-start underline-offset-[6px] hover:underline"
          >
            <ChevronLeft className="size-6" strokeWidth={1.5} aria-hidden />
            <span className="hidden sm:inline">{back}</span>
          </Link>
        ) : (
          <span />
        )}
        <Logo
          url={config.theme?.assets?.logoUrl}
          name={config.store?.name ?? ""}
        />
        <p className="flex items-center gap-2 justify-self-end text-muted-foreground">
          <LockKeyhole className="size-[18px]" strokeWidth={1.5} aria-hidden />
          <span className="max-sm:sr-only">Secure checkout</span>
        </p>
      </div>
    </header>
  );
}
