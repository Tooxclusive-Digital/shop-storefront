"use client";

import Link from "next/link";
import Image from "next/image";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { MobileNav } from "@/themes/modave/layout/Header/ui/mobile-nav";
import { HeaderIcons } from "@/themes/modave/layout/Header/ui/header-icons";
import { isNavItemAllowed } from "@/shared/utils/header-menu";
import { withoutEmptyShop } from "@/themes/calla/layout/shop-links";
import { WhatsAppIcon, storeWhatsAppUrl } from "./whatsapp";

type Props = { config: StorefrontConfigV1 };

/**
 * Clair de Lune's header: the name on the left, the nav, then a round
 * WhatsApp button (when the store has a number) and Book now. On a phone:
 * the name and the menu; booking is the bar along the bottom.
 */
export function SiteHeader({ config }: Props) {
  const nav = config?.header?.nav;
  const ui = config?.ui?.headerMenu;
  const logoUrl = config?.theme?.assets?.logoUrl;
  const storeName = config?.store?.name ?? "";
  const whatsappUrl = storeWhatsAppUrl(config);

  if (!nav?.enabled) return null;

  const items = withoutEmptyShop(
    (nav.items ?? []).filter((item) => isNavItemAllowed(item, ui)),
    config,
  );

  return (
    <header className="relative z-40 bg-background text-foreground">
      <div className="mx-auto flex h-16 max-w-300 items-center justify-between gap-6 px-4 md:h-19 md:px-8">
        <Link href="/" className="flex shrink-0 items-center">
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
            <span className="text-lg font-bold tracking-tight md:text-xl">
              {storeName}
            </span>
          )}
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-8 lg:flex">
          {items.map((item) => (
            <Link
              key={`${item.href}:${item.label}`}
              href={item.href}
              className="text-[15px] font-medium hover:text-muted-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <div className="hidden md:block">
            <HeaderIcons icons={{ ...nav.icons, search: false }} />
          </div>
          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noreferrer"
              aria-label="Message us on WhatsApp"
              className="hidden size-11 items-center justify-center rounded-full border border-border hover:bg-muted md:inline-flex"
            >
              <WhatsAppIcon className="size-5" />
            </a>
          ) : null}
          <Link
            href="/services"
            className="hidden min-h-11 items-center justify-center rounded-full bg-primary px-5.5 text-[15px] font-semibold text-primary-foreground hover:opacity-90 md:inline-flex"
          >
            Book now
          </Link>
          <div className="lg:hidden">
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
