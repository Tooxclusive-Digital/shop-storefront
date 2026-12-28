"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { MobileNav } from "@/themes/modave/layout/Header/ui/mobile-nav";
import { HeaderIcons } from "@/themes/modave/layout/Header/ui/header-icons";
import { isBookingHero } from "@/themes/booking/photos";
import { realLogo } from "@/themes/adire/lib/names";
import { isNavItemAllowed } from "@/shared/utils/header-menu";
import { WRAP } from "../ui";
import { withoutEmptyShop } from "./shop-links";

type Props = { config: StorefrontConfigV1 };

/**
 * Suku's header: the name, the menu, the basket and Book, in the shop's own
 * colour. On the homepage it lies over the hero, whose photo runs up behind
 * it. No search: a booking site is browsed by service, not searched.
 */
export function SiteHeader({ config }: Props) {
  const pathname = usePathname();
  const nav = config?.header?.nav;
  const ui = config?.ui?.headerMenu;
  const logoUrl = realLogo(config?.theme?.assets?.logoUrl) ?? undefined;
  const storeName = config?.store?.name ?? "";

  if (!nav?.enabled) return null;

  const items = withoutEmptyShop(
    (nav.items ?? []).filter((item) => isNavItemAllowed(item, ui)),
    config,
  );
  const overHero = pathname === "/" && isBookingHero(config.pages?.home?.hero);

  return (
    <header
      className={`relative z-40 text-primary-foreground ${overHero ? "" : "bg-primary"}`}
    >
      <div
        className={`${WRAP} flex h-16 items-center justify-between gap-3 md:h-21 md:gap-8`}
      >
        <Link href="/" className="flex min-w-0 items-center">
          {logoUrl ? (
            // Most logos are drawn for white, so it brings its own.
            <span className="relative block h-10 w-28 bg-background md:h-12 md:w-36">
              <Image
                src={logoUrl}
                alt={storeName}
                fill
                sizes="160px"
                className="object-contain p-1.5"
                priority
              />
            </span>
          ) : (
            <span className="truncate font-heading text-[23px] leading-tight md:text-[28px]">
              {storeName}
            </span>
          )}
        </Link>

        <nav
          aria-label="Main"
          className="hidden flex-wrap items-center gap-x-7 lg:flex"
        >
          {items.map((item) => (
            <Link
              key={`${item.href}:${item.label}`}
              href={item.href}
              className="text-[16px] font-medium underline-offset-[6px] hover:underline"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1 md:gap-4">
          {/* On this colour the icons' usual grey hover would hide them. */}
          <div className="max-md:[&_[aria-label=Account]]:hidden [&_button:hover]:bg-primary-foreground/15 [&_button:hover]:text-primary-foreground">
            <HeaderIcons icons={{ ...nav.icons, search: false }} />
          </div>
          <Link
            href="/services"
            className="hidden min-h-12 items-center justify-center rounded-[var(--radius-button,0px)] bg-background px-6 text-[16px] font-semibold text-foreground hover:opacity-90 md:inline-flex"
          >
            Book
          </Link>
          <div className="lg:hidden [&_button:hover]:bg-primary-foreground/15 [&_button:hover]:text-primary-foreground [&>div]:flex!">
            <MobileNav
              items={items}
              extraLinks={nav.mobile?.extraLinks}
              logoUrl={logoUrl}
              storeName={storeName}
            />
          </div>
        </div>
      </div>
    </header>
  );
}
