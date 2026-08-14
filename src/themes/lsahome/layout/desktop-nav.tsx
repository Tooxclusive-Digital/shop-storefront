"use client";

import * as React from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { ChevronDown } from "lucide-react";
import type { NavItem } from "@/config/types/header-types";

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
        }

        const mega = item as MegaNavItem;
        const isOpen = openLabel === mega.label;

        return (
          <div key={mega.label} className="relative">
            <button
              type="button"
              onClick={() => toggle(mega.label)}
              aria-expanded={isOpen}
              aria-controls={`lsa-mega-${mega.label}`}
              className={`flex items-center gap-1 text-base font-medium transition-colors ${
                isOpen ? "text-primary" : "text-foreground hover:text-primary"
              }`}
            >
              {mega.label}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`}
              />
            </button>

            {isOpen ? (
              <MegaPanel id={`lsa-mega-${mega.label}`} item={mega} onNavigate={close} />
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

  return (
    <div
      id={id}
      className="absolute left-1/2 top-full z-50 mt-4 w-[min(90vw,720px)] -translate-x-1/2 border border-border bg-background shadow-xl"
    >
      <div className="grid grid-cols-[1.4fr_1fr]">
        <div className="space-y-5 p-6">
          {sections.map((section) => (
            <div key={section.title}>
              <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                {section.title}
              </p>
              <ul className="grid grid-cols-2 gap-x-4 gap-y-1.5">
                {section.items.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      onClick={onNavigate}
                      className="block py-0.5 text-sm text-foreground hover:text-primary"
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
            className="inline-block pt-1 text-sm font-semibold text-primary hover:underline"
          >
            Shop all {item.label} →
          </Link>
        </div>

        {item.feature ? (
          <Link
            href={item.feature.href}
            onClick={onNavigate}
            className="group relative block border-l border-border"
          >
            <div className="relative h-full min-h-[220px] w-full overflow-hidden">
              <Image
                src={item.feature.image.src}
                alt={item.feature.image.alt}
                fill
                sizes="280px"
                className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              <div className="absolute inset-0 bg-black/10 transition-colors group-hover:bg-black/20" />
              <span className="absolute bottom-3 left-3 bg-background px-2.5 py-1 text-xs font-semibold text-foreground">
                {item.feature.label}
              </span>
            </div>
          </Link>
        ) : null}
      </div>
    </div>
  );
}
