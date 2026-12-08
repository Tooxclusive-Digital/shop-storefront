"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { motion } from "framer-motion";
import {
  X,
  ChevronLeft,
  ChevronRight,
  Bath,
  Bed,
  BedDouble,
  CookingPot,
  ConciergeBell,
  DoorOpen,
  Flame,
  Flower2,
  Gift,
  Heart,
  Lamp,
  LayoutGrid,
  LogIn,
  Package,
  Percent,
  ShoppingBag,
  Sofa,
  Sparkles,
  Store,
  Tag,
  Trees,
  UserRound,
  UtensilsCrossed,
  type LucideIcon,
} from "lucide-react";
import type {
  NavIconName,
  NavItem,
  NavSectionItem,
} from "@/config/types/header-types";
import { cn } from "@/lib/utils";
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
  account: UserRound,
  wishlist: Heart,
  stores: Store,
} as const;

const CONFIG_ICON: Record<NavIconName, LucideIcon> = {
  flame: Flame,
  tag: Tag,
  percent: Percent,
  sparkles: Sparkles,
  gift: Gift,
};

/** A tile's soft background and the deeper shade of the same colour
 * for its icon. Written out in full so Tailwind keeps every class. */
const TONE = {
  red: "bg-red-100 text-red-600",
  pink: "bg-pink-100 text-pink-600",
  violet: "bg-violet-100 text-violet-600",
  indigo: "bg-indigo-100 text-indigo-600",
  sky: "bg-sky-100 text-sky-700",
  teal: "bg-teal-100 text-teal-700",
  emerald: "bg-emerald-100 text-emerald-700",
  amber: "bg-amber-100 text-amber-700",
  orange: "bg-orange-100 text-orange-600",
  slate: "bg-slate-100 text-slate-600",
} as const;

type Tone = keyof typeof TONE;
type TileArt = { icon: LucideIcon; tone: Tone };

/**
 * An icon and colour for a department or room, picked from its name: the
 * menu shows icons rather than photos (Smyths-style), and the nav data
 * carries no icon of its own. Matching on words keeps a renamed or new
 * department iconned ("Bath & Towels" still finds the bath), and gives a
 * department the same colour wherever it appears (Bath and Bathroom are
 * both teal), with a grey grid for anything unrecognised.
 */
const ART_BY_WORD: Array<[RegExp, TileArt]> = [
  [/mattress/i, { icon: BedDouble, tone: "violet" }],
  [/bedding|bed|duvet|sheet|pillow|bedroom|sleep/i, { icon: Bed, tone: "sky" }],
  [/bath|towel|bathroom/i, { icon: Bath, tone: "teal" }],
  [/kitchen|cook/i, { icon: CookingPot, tone: "orange" }],
  [/dining|tableware/i, { icon: UtensilsCrossed, tone: "amber" }],
  [/living|sofa|home|decor|furniture/i, { icon: Sofa, tone: "emerald" }],
  [/accessor|lamp|light/i, { icon: Lamp, tone: "amber" }],
  [/fragrance|scent|candle|diffuser/i, { icon: Flower2, tone: "pink" }],
  [/outdoor|garden/i, { icon: Trees, tone: "emerald" }],
  [/gift/i, { icon: Gift, tone: "pink" }],
  [/sale|offer|deal/i, { icon: Tag, tone: "red" }],
  [/concierge|service/i, { icon: ConciergeBell, tone: "indigo" }],
  [/room/i, { icon: DoorOpen, tone: "indigo" }],
  [/shop/i, { icon: ShoppingBag, tone: "orange" }],
];

function artFor(name: string, configured?: NavIconName): TileArt {
  const match = ART_BY_WORD.find(([re]) => re.test(name))?.[1] ?? {
    icon: LayoutGrid,
    tone: "slate" as const,
  };
  // A nav item's own icon (Sale's flame) wins; the colour still comes
  // from its name.
  return configured ? { ...match, icon: CONFIG_ICON[configured] } : match;
}

/** Stack-based state — each level replaces the panel content rather than
 * expanding in place (a drill-down, not an accordion). LSA's real nav
 * data is only 2 levels deep everywhere (department -> flat subcategory
 * list), so there's no 3rd screen to push into. If a department ever
 * gains real 3-level data, add a level here rather than faking depth.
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

/** The round icon tile beside a top-level row, in its department's
 * colour. */
function IconTile({ art }: { art: TileArt }) {
  const Icon = art.icon;
  return (
    <span
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-full",
        TONE[art.tone],
      )}
    >
      <Icon className="size-5" strokeWidth={1.75} aria-hidden />
    </span>
  );
}

const rowClass =
  "flex w-full cursor-pointer items-center gap-4 px-4 py-2.5 text-left";

function TopRow({
  art,
  label,
  drills,
  sale,
}: {
  art: TileArt;
  label: string;
  drills: boolean;
  sale?: boolean;
}) {
  return (
    <>
      <IconTile art={art} />
      <span
        className={cn(
          "flex-1 text-base font-medium",
          sale ? "text-destructive" : "text-foreground",
        )}
      >
        {label}
      </span>
      {/* A chevron only where the row opens a further list; a plain link
          goes straight to its page. */}
      {drills ? (
        <ChevronRight className="size-5 shrink-0 text-primary" aria-hidden />
      ) : null}
    </>
  );
}

/** Back, the level's name, and its "Shop all" link, along the top of a
 * drilled-in list. */
function LevelHeader({
  title,
  onBack,
  shopAll,
  onNavigate,
}: {
  title: string;
  onBack: () => void;
  shopAll?: { label: string; href: string };
  onNavigate: () => void;
}) {
  return (
    <div className="mx-4 flex items-center justify-between gap-3 border-b border-border py-4">
      <button
        type="button"
        onClick={onBack}
        className="flex min-w-0 cursor-pointer items-center gap-2 text-left"
        aria-label={`Back to the main menu from ${title}`}
      >
        <ChevronLeft className="size-5 shrink-0 text-primary" aria-hidden />
        <span className="truncate font-heading text-lg font-semibold text-foreground">
          {title}
        </span>
      </button>
      {shopAll ? (
        <Link
          href={shopAll.href}
          onClick={onNavigate}
          className="shrink-0 text-sm font-medium text-primary underline underline-offset-2"
        >
          {shopAll.label}
        </Link>
      ) : null}
    </div>
  );
}

function ListRow({
  href,
  label,
  onNavigate,
  tone = "default",
}: {
  href: string;
  label: string;
  onNavigate: () => void;
  tone?: "default" | "sale";
}) {
  return (
    <Link
      href={href}
      onClick={onNavigate}
      className={cn(
        "block px-4 py-3.5 text-base",
        tone === "sale" ? "font-medium text-destructive" : "text-foreground",
      )}
    >
      {label}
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
  const depth = stack.length;

  const push = (entry: NavStackEntry) => setStack((s) => [...s, entry]);
  const pop = () => setStack((s) => (s.length > 1 ? s.slice(0, -1) : s));
  const navigate = () => onClose();

  // The account row is drawn on its own (sign-in or account), so a
  // configured "My Account" link would only repeat it.
  const extraLinks = (config.extraLinks ?? []).filter(
    (l) => l.href !== "/account",
  );

  const roomsTitle = LSAHOME_SHOP_BY_ROOM.title ?? "Shop by Room";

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

        {/* Logo left, close right — constant across every level, so the
            panel always has a way out and stays branded. */}
        <div className="mx-4 flex h-16 shrink-0 items-center justify-between border-b border-border">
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
          <SheetClose className="-mr-1 p-1 text-foreground">
            <X className="size-6" />
            <span className="sr-only">Close</span>
          </SheetClose>
        </div>

        <div className="flex-1 overflow-y-auto">
          {/* Each level slides in from the side it was reached from. */}
          <motion.div
            key={`${depth}-${current.level}`}
            initial={{ opacity: 0, x: depth > 1 ? 24 : -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.22, ease: "easeOut" }}
            className="flex min-h-full flex-col"
          >
            {current.level === "root" ? (
              <>
                <nav className="py-2">
                  {/* Plain links as well as departments: the nav carries
                      both ("Shop All", "Sale" are plain links), and a
                      shopper can reach them on desktop too. They go
                      straight to their page, so no chevron. */}
                  {config.items.map((item) =>
                    isMega(item) ? (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => push({ level: "department", item })}
                        className={rowClass}
                      >
                        <TopRow
                          art={artFor(item.label)}
                          label={item.label}
                          drills
                        />
                      </button>
                    ) : (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={navigate}
                        className={rowClass}
                      >
                        <TopRow
                          art={artFor(item.label, item.icon)}
                          label={item.label}
                          drills={false}
                          sale={/sale/i.test(item.label)}
                        />
                      </Link>
                    ),
                  )}
                </nav>

                <div className="mx-4 border-t border-border" />

                {/* Shop by Room — same room taxonomy as the homepage,
                    set apart from the departments. */}
                <div className="py-2">
                  <button
                    type="button"
                    onClick={() => push({ level: "room" })}
                    className={rowClass}
                  >
                    <TopRow
                      art={{ icon: DoorOpen, tone: "indigo" }}
                      label={roomsTitle}
                      drills
                    />
                  </button>
                </div>

                {/* Account links on a grey band at the foot of the menu. */}
                <div className="mt-auto bg-muted px-4 py-3">
                  {session ? (
                    <Link
                      href="/account"
                      onClick={navigate}
                      className="flex items-center gap-3 py-3 text-base text-foreground"
                    >
                      <UserRound className="size-5 text-primary" aria-hidden />
                      My account
                    </Link>
                  ) : (
                    <Link
                      href="/login"
                      onClick={navigate}
                      className="flex items-center gap-3 py-3 text-base text-foreground"
                    >
                      <LogIn className="size-5 text-primary" aria-hidden />
                      Log in / Sign up
                    </Link>
                  )}
                  <Link
                    href="/account/orders"
                    onClick={navigate}
                    className="flex items-center gap-3 py-3 text-base text-foreground"
                  >
                    <Package className="size-5 text-primary" aria-hidden />
                    My orders
                  </Link>
                  {extraLinks.map((link) => {
                    const Icon = link.icon
                      ? EXTRA_LINK_ICON[link.icon]
                      : LayoutGrid;
                    return (
                      <Link
                        key={link.href}
                        href={link.href}
                        onClick={navigate}
                        className="flex items-center gap-3 py-3 text-base text-foreground"
                      >
                        <Icon className="size-5 text-primary" aria-hidden />
                        {link.label}
                      </Link>
                    );
                  })}
                </div>
              </>
            ) : null}

            {current.level === "department" ? (
              <>
                <LevelHeader
                  title={current.item.label}
                  onBack={pop}
                  shopAll={{
                    label: `Shop All ${current.item.label}`,
                    href: current.item.href,
                  }}
                  onNavigate={navigate}
                />
                <div className="py-2">
                  {current.item.sale ? (
                    <ListRow
                      href={current.item.sale.href}
                      label={current.item.sale.label}
                      onNavigate={navigate}
                      tone="sale"
                    />
                  ) : null}
                  {current.item.sections.map((section, idx) => (
                    <React.Fragment key={section.title || idx}>
                      {/* A titled section (Sleep's Bed Linen, Furniture…)
                          gets its heading, so the rows read as groups
                          rather than one long list. Blank titles, the
                          one-section menus, show no heading as before. */}
                      {section.title ? (
                        section.href ? (
                          <Link
                            href={section.href}
                            onClick={navigate}
                            className="block px-4 pt-4 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                          >
                            {section.title}
                          </Link>
                        ) : (
                          <p className="px-4 pt-4 pb-1 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            {section.title}
                          </p>
                        )
                      ) : null}
                      {section.items.map((sub: NavSectionItem) => (
                        <ListRow
                          key={sub.href}
                          href={sub.href}
                          label={sub.label}
                          onNavigate={navigate}
                        />
                      ))}
                    </React.Fragment>
                  ))}
                </div>
              </>
            ) : null}

            {current.level === "room" ? (
              <>
                <LevelHeader
                  title={roomsTitle}
                  onBack={pop}
                  onNavigate={navigate}
                />
                <div className="py-2">
                  {LSAHOME_SHOP_BY_ROOM.items.map((room) => (
                    <Link
                      key={room.id}
                      href={room.href}
                      onClick={navigate}
                      className={rowClass}
                    >
                      <TopRow
                        art={artFor(room.name)}
                        label={room.name}
                        drills={false}
                      />
                    </Link>
                  ))}
                </div>
              </>
            ) : null}
          </motion.div>
        </div>
      </SheetContent>
    </Sheet>
  );
}
