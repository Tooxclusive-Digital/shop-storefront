"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/config/types/header-types";

function normalizePath(p: string) {
  if (!p) return "/";
  const clean = p.split("?")[0].split("#")[0];
  return clean !== "/" ? clean.replace(/\/+$/, "") : "/";
}

function isActivePath(pathname: string, href: string, exact?: boolean) {
  const current = normalizePath(pathname);
  const target = normalizePath(href);
  if (exact) return current === target;
  if (target === "/") return current === "/";
  return current === target || current.startsWith(target + "/");
}

type MegaNavItem = Extract<NavItem, { type: "mega" }>;

/**
 * lsahome's own desktop nav — flat links plus hover mega-menus (sections
 * of sub-category links + a featured image tile), matching the same
 * NavItem["mega"] shape modave's DesktopOne uses, styled to lsahome's
 * sharp-border, minimal visual language instead of modave's rounded
 * cards.
 */
export function DesktopNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();
  const [openLabel, setOpenLabel] = React.useState<string | null>(null);

  const closeTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(
    null,
  );

  const clearCloseTimer = React.useCallback(() => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  }, []);

  const openMenu = React.useCallback(
    (label: string) => {
      clearCloseTimer();
      setOpenLabel(label);
    },
    [clearCloseTimer],
  );

  const scheduleClose = React.useCallback(() => {
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpenLabel(null);
      closeTimerRef.current = null;
    }, 200);
  }, [clearCloseTimer]);

  const closeAll = React.useCallback(() => {
    clearCloseTimer();
    setOpenLabel(null);
  }, [clearCloseTimer]);

  React.useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAll();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [closeAll]);

  React.useEffect(() => {
    closeAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  React.useEffect(() => {
    return () => {
      if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
    };
  }, []);

  function isMegaActive(item: MegaNavItem) {
    const hrefs: string[] = [
      ...(item.sections?.flatMap((s) => s.items.map((x) => x.href)) ?? []),
      ...(item.feature?.href ? [item.feature.href] : []),
    ];
    return hrefs.some((href) => isActivePath(pathname, href));
  }

  return (
    <nav className="hidden lg:flex items-center gap-7">
      {items.map((item) => {
        if (item.type === "mega") {
          const mega = item as MegaNavItem;
          const isOpen = openLabel === mega.label;
          const active = isMegaActive(mega);

          return (
            <div
              key={mega.label}
              className="relative flex items-center"
              onMouseEnter={() => openMenu(mega.label)}
              onMouseLeave={scheduleClose}
            >
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={`mega-${mega.label}`}
                className={`text-base font-medium transition-colors ${
                  active || isOpen
                    ? "text-primary"
                    : "text-foreground hover:text-primary"
                }`}
              >
                {mega.label}
              </button>

              {isOpen ? (
                <MegaPanel
                  id={`mega-${mega.label}`}
                  item={mega}
                  pathname={pathname}
                  onClose={closeAll}
                  onMouseEnter={() => openMenu(mega.label)}
                  onMouseLeave={scheduleClose}
                />
              ) : null}
            </div>
          );
        }

        const active = isActivePath(pathname, item.href);

        return (
          <Link
            key={item.label}
            href={item.href}
            className={`text-base font-medium transition-colors ${
              active ? "text-primary" : "text-foreground hover:text-primary"
            }`}
            aria-current={active ? "page" : undefined}
          >
            {item.label}
          </Link>
        );
      })}
    </nav>
  );
}

function MegaPanel({
  id,
  item,
  pathname,
  onClose,
  onMouseEnter,
  onMouseLeave,
}: {
  id: string;
  item: MegaNavItem;
  pathname: string;
  onClose: () => void;
  onMouseEnter: () => void;
  onMouseLeave: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 pointer-events-none">
      <button
        type="button"
        aria-label="Close menu"
        className="absolute inset-0 cursor-default pointer-events-auto"
        onClick={onClose}
      />

      <div
        className="absolute left-0 right-0 top-20 pointer-events-auto"
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
      >
        <div
          id={id}
          className="border-t border-b border-border bg-background shadow-sm"
        >
          <div className="mx-auto w-[95%] max-w-[88rem] py-10">
            <div className="grid gap-10 lg:grid-cols-[2fr_1px_1fr] items-stretch">
              <div className="space-y-6">
                {item.href ? (
                  <Link
                    href={item.href}
                    onClick={onClose}
                    className="inline-block text-sm font-semibold uppercase tracking-wide text-foreground hover:text-primary"
                  >
                    Shop all {item.label} →
                  </Link>
                ) : null}

                <div className="grid gap-8 md:grid-cols-3">
                  {(item.sections ?? []).map((sec) => (
                    <div key={sec.title} className="space-y-3">
                      {sec.href ? (
                        <Link
                          href={sec.href}
                          onClick={onClose}
                          className="font-heading text-lg font-semibold text-foreground hover:text-primary"
                        >
                          {sec.title}
                        </Link>
                      ) : (
                        <div className="font-heading text-lg font-semibold text-foreground">
                          {sec.title}
                        </div>
                      )}

                      <ul className="space-y-2">
                        {sec.items.map((link) => {
                          const active = isActivePath(
                            pathname,
                            link.href,
                            true,
                          );
                          return (
                            <li key={link.label}>
                              <Link
                                href={link.href}
                                onClick={onClose}
                                aria-current={active ? "page" : undefined}
                                className={`text-sm text-foreground hover:text-primary ${
                                  active ? "font-semibold" : ""
                                }`}
                              >
                                {link.label}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>

              <div className="hidden lg:block bg-border" />

              {item.feature ? (
                <Link
                  href={item.feature.href}
                  onClick={onClose}
                  className="group block"
                >
                  <div className="relative aspect-[4/5] w-full overflow-hidden">
                    <Image
                      src={item.feature.image.src}
                      alt={item.feature.image.alt}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="pt-4 text-base font-semibold text-foreground group-hover:text-primary">
                    {item.feature.label}
                  </div>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
