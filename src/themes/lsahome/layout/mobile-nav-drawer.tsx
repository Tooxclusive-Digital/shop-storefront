"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Package,
  Heart,
  Store,
} from "lucide-react";
import type { NavItem, NavSectionItem } from "@/config/types/header-types";
import { Button } from "@/shared/ui/button";
import { LSAHOME_SHOP_BY_ROOM } from "@/themes/lsahome/data/shop-by-room";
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

type MegaNavItem = Extract<NavItem, { type: "mega" }>;

const EXTRA_LINK_ICON = {
  account: Package,
  wishlist: Heart,
  stores: Store,
} as const;

/** Stack-based state — each level replaces the panel content rather than
 * expanding in place, matching Wayfair's mobile drill-down (not an
 * accordion). LSA's real nav data is only 2 levels deep everywhere
 * (department -> flat subcategory list) — no subcategory has children of
 * its own, so there's no 3rd "subcategory" screen to push into. If a
 * department ever gains real 3-level data, add a level here rather than
 * faking depth with today's flat lists.
 *
 * "room" is a separate, synthetic pseudo-department for LSAHOME_SHOP_BY_
 * ROOM — that data isn't a NavItem (it's the same room taxonomy used on
 * the homepage/collection cross-sell), so it gets its own stack entry
 * instead of being forced into the MegaNavItem shape. */
type NavStackEntry =
  | { level: "root" }
  | { level: "department"; item: MegaNavItem }
  | { level: "room" };

function isMega(item: NavItem): item is MegaNavItem {
  return item.type === "mega";
}

function RowThumb({
  image,
  alt,
}: {
  image?: { src: string; alt?: string };
  alt: string;
}) {
  if (!image) return <div className="h-11.5 w-11.5 shrink-0 bg-muted" />;
  return (
    <div className="relative h-11.5 w-11.5 shrink-0 overflow-hidden bg-muted">
      <Image
        src={image.src}
        alt={image.alt ?? alt}
        fill
        sizes="46px"
        className="object-cover"
      />
    </div>
  );
}

function BackRow({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full cursor-pointer items-center gap-2 border-b border-border bg-muted px-4 py-3 text-left text-sm text-foreground"
    >
      <ChevronLeft className="h-4 w-4 shrink-0" />
      <span className="underline underline-offset-2">{label}</span>
    </button>
  );
}

function TitleRow({ title }: { title: string }) {
  return (
    <div className="px-4 pb-3 pt-5">
      <h2 className="font-heading text-2xl font-bold text-foreground">
        {title}
      </h2>
    </div>
  );
}

/**
 * "Shop all Mattress →", matching the desktop mega menu.
 *
 * Its own row above the links rather than a small "See All" beside the
 * heading: it is the same destination the desktop panel gives top
 * billing, and the wording should match so a shopper moving between
 * breakpoints is not learning two names for one link.
 */
function ShopAllRow({
  label,
  href,
  onNavigate,
}: {
  label: string;
  href: string;
  onNavigate: () => void;
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className="flex w-full cursor-pointer items-center justify-between border-b border-border px-4 py-3 text-sm font-semibold text-primary"
    >
      Shop all {label}
      <span aria-hidden>→</span>
    </Link>
  );
}

function SaleRow({
  sale,
  onNavigate,
}: {
  sale: { label: string; href: string; image: { src: string; alt?: string } };
  onNavigate: () => void;
}) {
  return (
    <Link
      href={sale.href}
      onClick={onNavigate}
      className="flex w-full cursor-pointer items-center gap-3 border-b border-border px-4 py-3 text-left"
    >
      <div className="relative h-11.5 w-11.5 shrink-0 overflow-hidden bg-destructive">
        <Image
          src={sale.image.src}
          alt={sale.image.alt ?? sale.label}
          fill
          sizes="46px"
          className="object-cover"
        />
      </div>
      <span className="text-base font-semibold text-destructive">
        {sale.label}
      </span>
    </Link>
  );
}

export function MobileNavDrawer({
  open,
  onClose,
  config,
}: {
  open: boolean;
  onClose: () => void;
  config: MobileNavConfig;
}) {
  const { data: session } = useSession();
  const [stack, setStack] = React.useState<NavStackEntry[]>([
    { level: "root" },
  ]);

  // Reset to root whenever the drawer is reopened, so a stale drill-down
  // position from last time isn't shown.
  React.useEffect(() => {
    if (open) setStack([{ level: "root" }]);
  }, [open]);

  const current = stack[stack.length - 1];

  const push = (entry: NavStackEntry) => setStack((s) => [...s, entry]);
  const pop = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const navigate = () => onClose();

  return (
    <Sheet open={open} onOpenChange={(next) => !next && onClose()}>
      <SheetContent
        side="left"
        hideClose
        className="w-screen max-w-none gap-0 p-0 sm:max-w-none lg:hidden"
      >
        {/* Radix requires a Dialog title for a11y — visually hidden since
            the logo in the header row already communicates this. */}
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <SheetDescription className="sr-only">
          Browse departments and account links
        </SheetDescription>

        {/* Close button + logo — constant across every level, not just
            root, so the panel always has a way out and stays branded. */}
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
          {current.level === "root" ? (
            <>
              {config.extraLinks?.length ? (
                <div className="border-b border-border">
                  {config.extraLinks.map((link) => {
                    const Icon = link.icon
                      ? EXTRA_LINK_ICON[link.icon]
                      : Package;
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

              <nav>
                {/* Plain links as well as departments: the nav carries
                    both ("Shop All" and "Concierge Service" are
                    type:"link"), and filtering to isMega dropped them
                    entirely — two items a shopper can reach on desktop
                    but not here. They navigate straight rather than
                    drilling in, so no chevron. */}
                {config.items.map((item) =>
                  isMega(item) ? (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => push({ level: "department", item })}
                      className="flex w-full cursor-pointer items-center gap-3 border-b border-border px-4 py-3 text-left"
                    >
                      <RowThumb image={item.feature?.image} alt={item.label} />
                      <span className="flex-1 text-base font-medium text-foreground">
                        {item.label}
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </button>
                  ) : (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={navigate}
                      className="flex w-full cursor-pointer items-center gap-3 border-b border-border px-4 py-3 text-left"
                    >
                      {/* An empty thumb slot rather than none: these
                          links carry no image, and without it the label
                          sits flush left while every department row is
                          indented past its thumbnail — which read as a
                          heading rather than a row. */}
                      <div className="h-11.5 w-11.5 shrink-0" aria-hidden />
                      <span className="flex-1 text-base font-medium text-foreground">
                        {item.label}
                      </span>
                      <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                    </Link>
                  ),
                )}

                {/* Shop by Room — same room taxonomy as the homepage,
                    always last in the department list. */}
                <button
                  type="button"
                  onClick={() => push({ level: "room" })}
                  className="flex w-full cursor-pointer items-center gap-3 border-b border-border px-4 py-3 text-left"
                >
                  <RowThumb
                    image={{
                      src: "https://centa-hr.s3.eu-west-3.amazonaws.com/companies/019bbc22-ee74-7bfa-a6af-0a801a3d2e24/stores/019efeca-7959-715e-9402-a26caf90cde0/media/files/tmp/01a0028f-e665-7c17-9826-b083b0a4354f-room.jpg",
                    }}
                    alt={LSAHOME_SHOP_BY_ROOM.title ?? "Shop by Room"}
                  />
                  <span className="flex-1 text-base font-medium text-foreground">
                    {LSAHOME_SHOP_BY_ROOM.title}
                  </span>
                  <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
                </button>
              </nav>
            </>
          ) : null}

          {current.level === "room" ? (
            <>
              <BackRow label="Back to Main Menu" onClick={pop} />
              <TitleRow title={LSAHOME_SHOP_BY_ROOM.title ?? "Shop by Room"} />

              <div className="flex flex-col gap-6 px-4 pb-6">
                {LSAHOME_SHOP_BY_ROOM.items.map((room) => (
                  <Link key={room.id} href={room.href} onClick={navigate}>
                    <div className="relative aspect-4/3 w-full overflow-hidden rounded-lg bg-muted">
                      <Image
                        src={room.image.src}
                        alt={room.image.alt ?? room.name}
                        fill
                        sizes="100vw"
                        className="object-cover"
                      />
                    </div>
                    <p className="mt-3 text-lg font-semibold text-foreground">
                      {room.name}
                    </p>
                  </Link>
                ))}
              </div>
            </>
          ) : null}

          {current.level === "department" ? (
            <>
              <BackRow label="Back to Main Menu" onClick={pop} />
              <TitleRow title={current.item.label} />

              <ShopAllRow
                label={current.item.label}
                href={current.item.href}
                onNavigate={navigate}
              />

              {current.item.sale ? (
                <SaleRow sale={current.item.sale} onNavigate={navigate} />
              ) : null}

              {current.item.sections.map((section) =>
                section.items.map((sub: NavSectionItem) => (
                  <Link
                    key={sub.href}
                    href={sub.href}
                    onClick={navigate}
                    className="flex w-full items-center gap-3 border-b border-border px-4 py-3"
                  >
                    <RowThumb
                      image={sub.image ?? current.item.feature?.image}
                      alt={sub.label}
                    />
                    <span className="flex-1 text-base font-medium text-foreground">
                      {sub.label}
                    </span>
                  </Link>
                )),
              )}
            </>
          ) : null}
        </div>

        {current.level === "root" ? (
          <div className="shrink-0 border-t border-border p-4">
            {session ? (
              <Button asChild className="w-full rounded-full">
                <Link href="/account" onClick={navigate}>
                  My Account
                </Link>
              </Button>
            ) : (
              <Button asChild className="w-full rounded-full">
                <Link href="/login" onClick={navigate}>
                  Sign In
                </Link>
              </Button>
            )}
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
