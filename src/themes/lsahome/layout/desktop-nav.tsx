"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { Flame, Tag, Percent, Sparkles, Gift } from "lucide-react";
import type { NavItem, NavIconName } from "@/config/types/header-types";
import { LSAHOME_SHOP_BY_ROOM } from "@/themes/lsahome/data/shop-by-room";

type MegaNavItem = Extract<NavItem, { type: "mega" }>;

const NAV_ICONS: Record<NavIconName, React.ComponentType<{ className?: string }>> = {
  flame: Flame,
  tag: Tag,
  percent: Percent,
  sparkles: Sparkles,
  gift: Gift,
};

function isSamePath(pathname: string, href: string) {
  const strip = (p: string) => p.replace(/\/+$/, "") || "/";
  const current = strip(pathname.split(/[?#]/)[0]);
  const target = strip(href.split(/[?#]/)[0]);
  return target === "/"
    ? current === "/"
    : current === target || current.startsWith(target + "/");
}

/**
 * lsahome's own desktop nav. Category items with a "mega" config open a
 * click-to-toggle panel (not hover) — clicking the label opens it,
 * clicking again, clicking a link, clicking outside, or pressing Escape
 * all close it.
 */
export function DesktopNav({
  items,
  specialItems,
}: {
  items: NavItem[];
  /** Per-item className overrides matched by label — the same mechanism
   * modave's desktop nav already uses, wired in here too rather than
   * inventing a second one, so a config like "Sale" -> red text works
   * the same way regardless of which theme is rendering it. */
  specialItems?: Array<{ matchLabel: string; className: string }>;
}) {
  const pathname = usePathname();
  const [openLabel, setOpenLabel] = React.useState<string | null>(null);
  const containerRef = React.useRef<HTMLElement | null>(null);

  const getSpecialClass = (label: string) =>
    specialItems?.find((s) => s.matchLabel === label)?.className ?? "";

  const toggle = (label: string) => {
    setOpenLabel((current) => (current === label ? null : label));
  };

  const close = React.useCallback(() => setOpenLabel(null), []);

  React.useEffect(() => {
    if (!openLabel) return;

    const onPointerDown = (e: PointerEvent) => {
      if (!containerRef.current) return;
      if (!containerRef.current.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };

    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [openLabel, close]);

  React.useEffect(() => {
    close();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <nav
      ref={containerRef as React.RefObject<HTMLElement>}
      className="hidden lg:flex items-center gap-7"
    >
      {items.map((item) => {
        if (item.type !== "mega") {
          const active = isSamePath(pathname, item.href);
          const Icon = item.icon ? NAV_ICONS[item.icon] : null;
          return (
            <React.Fragment key={item.label}>
              {/* Marks an item that isn't a product department, so it
                  doesn't read as another category. Decorative only —
                  hidden from assistive tech. */}
              {item.dividerBefore ? (
                <span aria-hidden className="h-4 w-px shrink-0 bg-border" />
              ) : null}
              <Link
                href={item.href}
                onClick={close}
                // inline-flex + items-center on the link itself, not just
                // its parent row: a label alone sits on its text baseline,
                // but adding an icon needs the two centered against each
                // other, and matching every item to the same box model
                // (rather than only the ones with an icon) is what keeps
                // a bolder-weight label like Sale from looking a hair off
                // vertically next to its font-medium siblings.
                //
                // -ml-2 on an icon item only: the row's gap-7 is one fixed
                // value for every gap, so an icon's own width plus its
                // gap-1 to the label stacks on top of that and makes the
                // space before *this* item alone read as wider than every
                // other gap in the row. A full -ml-4 (the icon's exact
                // footprint) overcorrected — perceived spacing isn't the
                // same as the box model's numbers, an icon glyph reads as
                // "closer" than its bounding box — so this only pulls
                // back half of it.
                className={`inline-flex items-center gap-1 text-sm font-medium leading-none transition-colors ${
                  Icon ? "-ml-2" : ""
                } ${
                  active ? "text-primary" : "text-foreground hover:text-primary"
                } ${getSpecialClass(item.label)}`}
                aria-current={active ? "page" : undefined}
              >
                {Icon ? <Icon className="size-3 shrink-0" /> : null}
                {item.label}
              </Link>
            </React.Fragment>
          );
        }

        const mega = item as MegaNavItem;
        const isOpen = openLabel === mega.label;

        return (
          <div key={mega.label}>
            <button
              type="button"
              onClick={() => toggle(mega.label)}
              aria-expanded={isOpen}
              aria-controls={`lsa-mega-${mega.label}`}
              // cursor-pointer explicitly: this is a <button>, which
              // defaults to the arrow cursor, while its plain-link
              // siblings are <a href> and get the hand for free — so
              // without it the mega-menu items feel unclickable next to
              // the ones beside them.
              className={`inline-flex cursor-pointer items-center text-sm leading-none transition-colors ${
                isOpen
                  ? "font-semibold text-primary"
                  : "font-medium text-foreground hover:text-primary"
              } ${getSpecialClass(mega.label)}`}
            >
              {mega.label}
            </button>

            {isOpen ? (
              <MegaPanel
                id={`lsa-mega-${mega.label}`}
                item={mega}
                onNavigate={close}
              />
            ) : null}
          </div>
        );
      })}
    </nav>
  );
}

function MegaPanel({
  id,
  item,
  onNavigate,
}: {
  id: string;
  item: MegaNavItem;
  onNavigate: () => void;
}) {
  const sections = item.sections ?? [];
  // Several titled sections sit side by side as columns; one keeps the
  // original single list.
  const asColumns = sections.length > 1;
  const features = item.features ?? (item.feature ? [item.feature] : []);

  // Anchored to the sticky <header> (its nearest positioned ancestor) via
  // top-full, not fixed to the viewport — a fixed top offset broke once
  // the promo strip above the header started scrolling away on its own,
  // since the header's on-screen position no longer matched a constant
  // pixel value. top-full always sits flush under the header regardless
  // of scroll position or whether the strip is currently visible.
  return (
    <div className="absolute inset-x-0 top-full z-50">
      <div
        id={id}
        className="border-t border-b border-border bg-background shadow-xl"
      >
        {/* Inset well past the header's own w-[95%] max-w-[88rem]: the
            panel's background still spans the full width, but its
            contents pull in so the menu reads as its own surface rather
            than a continuation of the header bar. The inset only applies
            from xl — below that there is not enough room to give away
            200px. */}
        <div className="mx-auto w-[95%] max-w-352 px-0 pt-5 pb-6.25 xl:px-25">
          <div className="grid gap-8 lg:grid-cols-[2fr_1fr] items-stretch">
            <div className="space-y-4">
              {/* Above the links, in the slot the "Shop by category"
                  heading used to occupy: it names the whole menu, so it
                  reads as the lead-in to the list rather than an
                  afterthought below it. */}
              {/* border-b on the Link itself, which is inline-block —
                  so the rule stops at the end of the text rather than
                  running the width of the column. */}
              <Link
                href={item.href}
                onClick={onNavigate}
                className="inline-block border-b border-primary/60 pb-1 text-xs font-bold uppercase tracking-wider text-primary transition-colors hover:border-primary"
              >
                Shop all {item.label} →
              </Link>

              {asColumns ? (
                // Several sections (a department with its categories as
                // headings, e.g. Sleep > Bed Linen > Pillowcases): one
                // column per heading, side by side. Stacked, four headings
                // made the panel taller than the screen. A heading with an
                // href links to that category's page.
                <div className="flex flex-wrap gap-x-10 gap-y-6">
                  {sections.map((section, idx) => (
                    <div key={section.title || idx} className="min-w-0">
                      {section.title ? (
                        section.href ? (
                          <Link
                            href={section.href}
                            onClick={onNavigate}
                            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary"
                          >
                            {section.title}
                          </Link>
                        ) : (
                          <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                            {section.title}
                          </p>
                        )
                      ) : null}
                      <ul className="grid gap-y-1.5">
                        {section.items.map((link) => (
                          <li key={link.href}>
                            <Link
                              href={link.href}
                              onClick={onNavigate}
                              className="block py-0.5 text-sm font-semibold text-foreground hover:text-primary"
                            >
                              {link.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ) : null}

              {(asColumns ? [] : sections).map((section, idx) => (
                // Index, not title: titles are blank for lsahome (see
                // below), so keying on them would give every section the
                // same key the moment a menu has more than one.
                <div key={section.title || idx}>
                  {/* Skipped when the title is blank: a menu whose only
                      section is the links themselves does not need a
                      heading above them, and lsahome sets "" for that.
                      Other stores keep theirs. */}
                  {section.title ? (
                    section.href ? (
                      <Link
                        href={section.href}
                        onClick={onNavigate}
                        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-muted-foreground hover:text-primary"
                      >
                        {section.title}
                      </Link>
                    ) : (
                      <p className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        {section.title}
                      </p>
                    )
                  ) : null}
                  {/* grid-flow-col with a fixed 4 rows: the default row-major
                      flow put item 1 and item 2 side by side, so two
                      products added to the top of the list landed in
                      different columns instead of following each other.
                      Column-major fills 4 down, then wraps — and
                      grid-cols-[max-content] keeps the second column
                      beside the first rather than pushed to the far
                      edge by an equal-width split. */}
                  <ul className="grid grid-flow-col grid-rows-4 auto-cols-max gap-x-16 gap-y-1.5">
                    {section.items.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={onNavigate}
                          className="block py-0.5 text-sm font-semibold text-foreground hover:text-primary"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="border-t border-border pt-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  {LSAHOME_SHOP_BY_ROOM.title}
                </p>
                <div className="grid grid-cols-4 gap-3">
                  {LSAHOME_SHOP_BY_ROOM.items.map((room) => (
                    <Link
                      key={room.id}
                      href={room.href}
                      onClick={onNavigate}
                      className="group block"
                    >
                      {/* 4:3 rather than square: four of these across
                          two-thirds of the panel made the tallest block
                          in the menu, and a room shot is a wide scene
                          anyway — the crop suits it better than a
                          square did. */}
                      <div className="relative aspect-4/3 w-full overflow-hidden">
                        <Image
                          src={room.image.src}
                          alt={room.image.alt ?? room.name}
                          fill
                          sizes="15vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <p className="mt-1 text-xs font-medium text-foreground group-hover:text-primary">
                        {room.name}
                      </p>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {features.length ? (
              <div
                className={`grid h-full gap-4 ${features.length > 1 ? "grid-cols-2" : "grid-cols-1"}`}
              >
                {features.map((feature) => (
                  <Link
                    key={feature.href + feature.label}
                    href={feature.href}
                    onClick={onNavigate}
                    className="group relative block h-full"
                  >
                    <div className="relative h-full w-full overflow-hidden">
                      <Image
                        src={feature.image.src}
                        alt={feature.image.alt}
                        fill
                        sizes="(min-width: 1024px) 30vw, 90vw"
                        className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                      <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/20" />
                      <span className="absolute bottom-3 left-3 bg-background px-2.5 py-1 text-xs font-semibold text-foreground">
                        {feature.label}
                      </span>
                    </div>
                  </Link>
                ))}
              </div>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
