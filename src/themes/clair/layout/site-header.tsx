"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { MobileNav } from "@/themes/modave/layout/Header/ui/mobile-nav";
import { HeaderIcons } from "@/themes/modave/layout/Header/ui/header-icons";
import { isNavItemAllowed } from "@/shared/utils/header-menu";
import { withoutEmptyShop } from "@/themes/calla/layout/shop-links";
import { isBookingHero } from "@/themes/booking/photos";
import { realLogo } from "@/themes/adire/lib/names";
import { WRAP } from "../ui/section";
import { WhatsAppIcon, storeWhatsAppUrl } from "./whatsapp";

type Props = { config: StorefrontConfigV1 };

/**
 * Asiko's header: the name on the left, the nav beside it, then the basket,
 * a WhatsApp button (when the store has a number) and Book now, on the
 * shop's soft colour. On the homepage it lies over the hero. On a phone:
 * the name, the basket and the menu; booking is the bar along the bottom.
 */
export function SiteHeader({ config }: Props) {
  const pathname = usePathname();
  const nav = config?.header?.nav;
  const ui = config?.ui?.headerMenu;
  const logoUrl = realLogo(config?.theme?.assets?.logoUrl) ?? undefined;
  const storeName = config?.store?.name ?? "";
  const whatsappUrl = storeWhatsAppUrl(config);

  if (!nav?.enabled) return null;

  const items = withoutEmptyShop(
    (nav.items ?? []).filter((item) => isNavItemAllowed(item, ui)),
    config,
  );

  const overHero = pathname === "/" && isBookingHero(config.pages?.home?.hero);

  return (
    <header
      className={`relative z-40 text-accent-foreground ${overHero ? "" : "bg-accent"}`}
    >
      <div
        className={`${WRAP} flex h-16 items-center justify-between gap-3 md:h-20 md:gap-8`}
      >
        <Link href="/" className="flex min-w-0 items-center">
          {logoUrl ? (
            <span className="relative block h-9 w-32 md:h-10 md:w-36">
              <Image
                src={logoUrl}
                alt={storeName}
                fill
                className="object-contain object-left"
                priority
              />
            </span>
          ) : (
            <span className="truncate text-[20px] font-bold tracking-[-0.02em] md:text-[22px]">
              {storeName}
            </span>
          )}
        </Link>

        <nav
          aria-label="Main"
          className="mr-auto hidden flex-wrap items-center gap-x-6.5 lg:flex"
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

        <div className="flex shrink-0 items-center gap-1 md:gap-3">
          <div className="max-md:[&_[aria-label=Account]]:hidden [&_button:hover]:bg-foreground/10 [&_button:hover]:text-inherit">
            <HeaderIcons icons={{ ...nav.icons, search: false }} />
          </div>
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Message us on WhatsApp"
              className="hidden size-11 items-center justify-center rounded-[10px] bg-background text-foreground hover:opacity-90 md:inline-flex"
            >
              <WhatsAppIcon className="size-5" />
            </a>
          ) : null}
          <Link
            href="/services"
            className="hidden min-h-12 items-center justify-center rounded-[var(--radius-button,10px)] bg-foreground px-5.5 text-[16px] font-semibold text-background hover:opacity-90 md:inline-flex"
          >
            Book now
          </Link>
          <div className="lg:hidden [&>div]:flex! [&_button:hover]:bg-foreground/10 [&_button:hover]:text-inherit">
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
