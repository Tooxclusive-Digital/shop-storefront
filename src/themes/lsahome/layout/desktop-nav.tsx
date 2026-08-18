"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/config/types/header-types";
import { LSAHOME_SHOP_BY_ROOM } from "@/themes/lsahome/data/shop-by-room";

type MegaNavItem = Extract<NavItem, { type: "mega" }>;

function isSamePath(pathname: string, href: string) {
  const strip = (p: string) => p.replace(/\/+$/, "") || "/";
  const current = strip(pathname.split(/[?#]/)[0]);
  const target = strip(href.split(/[?#]/)[0]);
  return target === "/" ? current === "/" : current === target || current.startsWith(target + "/");
}

/**
 * lsahome's own desktop nav. Category items with a "mega" config open a
 * click-to-toggle panel (not hover) — clicking the label opens it,
 * clicking again, clicking a link, clicking outside, or pressing Escape
 * all close it.
 */
export function DesktopNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const [openLabel, setOpenLabel] = React.useState<string | null>(null);
  const containerRef = React.useRef<HTMLElement | null>(null);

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
          return (
            <React.Fragment key={item.label}>
              {/* Marks an item that isn't a product department, so it
                  doesn't read as another category. Decorative only —
                  hidden from assistive tech. */}
              {item.dividerBefore ? (
                <span
                  aria-hidden
                  className="h-4 w-px shrink-0 bg-border"
                />
              ) : null}
              <Link
                href={item.href}
                onClick={close}
                className={`text-sm font-medium transition-colors ${
                  active ? "text-primary" : "text-foreground hover:text-primary"
                }`}
                aria-current={active ? "page" : undefined}
              >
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
              className={`text-sm transition-colors ${
                isOpen
                  ? "font-semibold text-primary"
                  : "font-medium text-foreground hover:text-primary"
              }`}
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
        <div className="mx-auto w-[95%] max-w-[88rem] py-6">
          <div className="grid gap-10 lg:grid-cols-[2fr_1fr] items-stretch">
            <div className="space-y-5">
              {sections.map((section) => (
                <div key={section.title}>
                  <p className="mb-2 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                    {section.title}
                  </p>
                  <ul className="grid grid-cols-2 gap-x-6 gap-y-2.5">
                    {section.items.map((link) => (
                      <li key={link.href}>
                        <Link
                          href={link.href}
                          onClick={onNavigate}
                          className="block py-0.5 text-base text-foreground hover:text-primary"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <Link
                href={item.href}
                onClick={onNavigate}
                className="inline-block pt-1 text-base font-semibold text-primary hover:underline"
              >
                Shop all {item.label} →
              </Link>

              <div className="border-t border-border pt-5">
                <p className="mb-3 text-sm font-semibold uppercase tracking-wider text-muted-foreground">
                  {LSAHOME_SHOP_BY_ROOM.title}
                </p>
                <div className="grid grid-cols-4 gap-4">
                  {LSAHOME_SHOP_BY_ROOM.items.map((room) => (
                    <Link
                      key={room.id}
                      href={room.href}
                      onClick={onNavigate}
                      className="group block"
                    >
                      <div className="relative aspect-square w-full overflow-hidden">
                        <Image
                          src={room.image.src}
                          alt={room.image.alt ?? room.name}
                          fill
                          sizes="15vw"
                          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-foreground group-hover:text-primary">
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
