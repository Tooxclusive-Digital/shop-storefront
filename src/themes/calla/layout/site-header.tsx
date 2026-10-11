"use client";

import Link from "next/link";
import Image from "next/image";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { MobileNav } from "@/themes/modave/layout/Header/ui/mobile-nav";
import { HeaderIcons } from "@/themes/modave/layout/Header/ui/header-icons";
import { isNavItemAllowed } from "@/shared/utils/header-menu";
import { withoutEmptyShop } from "./shop-links";

type Props = { config: StorefrontConfigV1 };

// Calla's header: the nav split either side of a centred logo, with Book
// always at the right. No search; a booking site is browsed by service,
// not searched. On a phone: menu, logo, Book.
export function SiteHeader({ config }: Props) {
  const nav = config?.header?.nav;
  const ui = config?.ui?.headerMenu;
  const logoUrl = config?.theme?.assets?.logoUrl;
  const storeName = config?.store?.name ?? "";

  if (!nav?.enabled) return null;

  const items = withoutEmptyShop(
    (nav.items ?? []).filter((item) => isNavItemAllowed(item, ui)),
    config,
  );
  const half = Math.ceil(items.length / 2);
  const left = items.slice(0, half);
  const right = items.slice(half);

  return (
    <header className="relative z-40 border-b border-border bg-background text-foreground">
      <div className="mx-auto grid h-16 max-w-7xl grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 md:h-21 md:px-10">
        <div className="flex items-center gap-7">
          <div className="md:hidden">
            <MobileNav
              items={items}
              extraLinks={nav.mobile?.extraLinks}
              logoUrl={logoUrl}
              storeName={storeName}
            />
          </div>
          <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
            {left.map((item) => (
              <Link
                key={`${item.href}:${item.label}`}
                href={item.href}
                className="text-[15px] hover:text-muted-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>

        <Link href="/" className="flex items-center justify-center">
          {logoUrl ? (
            <span className="relative block h-10 w-32 md:h-12 md:w-36">
              <Image
                src={logoUrl}
                alt={storeName}
                fill
                className="object-contain"
                priority
              />
            </span>
          ) : (
            <span className="font-heading text-2xl leading-none md:text-[32px]">
              {storeName}
            </span>
          )}
        </Link>

        <div className="flex items-center justify-end gap-6">
          <nav aria-label="More" className="hidden items-center gap-7 md:flex">
            {right.map((item) => (
              <Link
                key={`${item.href}:${item.label}`}
                href={item.href}
                className="text-[15px] hover:text-muted-foreground"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="hidden md:block">
            <HeaderIcons icons={{ ...nav.icons, search: false }} />
          </div>
          <Link
            href="/services"
            className="inline-flex min-h-11 items-center justify-center rounded-[var(--radius-button,2px)] bg-primary px-5 text-[15px] font-medium text-primary-foreground hover:opacity-90"
          >
            Book
          </Link>
        </div>
      </div>
    </header>
  );
}
