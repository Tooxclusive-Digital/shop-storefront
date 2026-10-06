"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/config/types/header-types";

function isSamePath(pathname: string, href: string) {
  const strip = (p: string) => p.replace(/\/+$/, "") || "/";
  const current = strip(pathname.split(/[?#]/)[0]);
  const target = strip(href.split(/[?#]/)[0]);
  return target === "/"
    ? current === "/"
    : current === target || current.startsWith(target + "/");
}

/**
 * Venam's desktop nav — a flat row of links, deliberately with no mega
 * panel. Modave already offers the overlay for merchants who want it;
 * Venam's whole point is the simpler alternative, so a nav item
 * configured as `type: "mega"` renders here as a plain link to its own
 * href rather than opening a panel. Its `sections`/`features` are
 * ignored, not lost — switching the store back to modave restores them.
 */
export function DesktopNav({ items }: { items: NavItem[] }) {
  const pathname = usePathname();

  return (
    // Clear of the logo: a long wordmark fills its box, and the links
    // started right after it.
    <nav className="hidden lg:flex items-center gap-7 lg:ml-6 xl:ml-12">
      {items.map((item) => {
        const active = isSamePath(pathname, item.href);
        // dividerBefore only exists on the non-mega arm of the NavItem
        // union, so it's read through the narrowed branch.
        const dividerBefore =
          item.type === undefined ? item.dividerBefore : false;
        return (
          <React.Fragment key={`${item.label}-${item.href}`}>
            {/* Marks an item that isn't a product department, so it
                doesn't read as another category. Decorative only —
                hidden from assistive tech. */}
            {dividerBefore ? (
              <span aria-hidden className="h-4 w-px shrink-0 bg-border" />
            ) : null}
            <Link
              href={item.href}
              className={`text-sm font-medium transition-colors ${
                active ? "text-primary" : "text-foreground hover:text-primary"
              }`}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          </React.Fragment>
        );
      })}
    </nav>
  );
}
