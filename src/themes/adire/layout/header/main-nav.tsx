"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/config/types/header-types";
import { isSaleName } from "../../lib/names";
import { container, saleText } from "../../lib/styles";

type MegaItem = Extract<NavItem, { type: "mega" }>;

const clean = (p: string) => p.split(/[?#]/)[0].replace(/\/+$/, "") || "/";

const isCurrent = (pathname: string, href: string) => {
  const target = clean(href);
  return target === "/"
    ? pathname === "/"
    : pathname === target || pathname.startsWith(`${target}/`);
};

/**
 * The screens the header is laid out for, narrowest first: from how wide, the
 * room left of a centred logo there, and the classes that switch at that width.
 */
const SCREENS = [
  { room: 390, beside: "lg:block", under: "", roomy: "lg:gap-x-7" },
  {
    room: 488,
    beside: "xl:block",
    under: "lg:block xl:hidden",
    roomy: "xl:gap-x-7",
  },
  {
    room: 528,
    beside: "min-[85rem]:block",
    under: "lg:block min-[85rem]:hidden",
    roomy: "min-[85rem]:gap-x-7",
  },
  {
    room: 568,
    beside: "min-[90rem]:block",
    under: "lg:block min-[90rem]:hidden",
    roomy: "min-[90rem]:gap-x-7",
  },
  {
    room: 616,
    beside: "2xl:block",
    under: "lg:block 2xl:hidden",
    roomy: "2xl:gap-x-7",
  },
  {
    room: 648,
    beside: "min-[100rem]:block",
    under: "lg:block min-[100rem]:hidden",
    roomy: "min-[100rem]:gap-x-7",
  },
];

/**
 * Where the links go: beside the logo from the first screen they fit on, and
 * on a line under it on anything narrower. Counted from their letters, so the
 * header is laid out the same on the server and never jumps.
 */
export function navPlaces(items: NavItem[]) {
  const letters = items.reduce((n, i) => n + i.label.length, 0);
  const from = (gap: number) =>
    SCREENS.find(
      (s) => letters * 8.6 + Math.max(0, items.length - 1) * gap <= s.room,
    );
  const fits = from(20);
  return {
    beside: fits?.beside,
    under: fits ? fits.under : "lg:block",
    roomy: from(28)?.roomy ?? "",
  };
}

const linkClass = (item: NavItem, current: boolean) =>
  `underline-offset-[6px] hover:underline ${current ? "underline" : ""} ${
    isSaleName(item.label) ? saleText : ""
  }`;

/** The laptop menu. Links with a panel open it on hover, focus or click. */
export function MainNav({
  items,
  className = "",
  listClassName = "",
}: {
  items: NavItem[];
  className?: string;
  listClassName?: string;
}) {
  const pathname = clean(usePathname() ?? "/");
  const [open, setOpen] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancel = () => {
    if (timer.current) clearTimeout(timer.current);
  };
  const closeSoon = () => {
    cancel();
    timer.current = setTimeout(() => setOpen(null), 180);
  };
  const show = (label: string) => {
    cancel();
    setOpen(label);
  };

  useEffect(() => cancel, []);

  return (
    <nav
      aria-label="Main"
      onMouseLeave={closeSoon}
      onKeyDown={(e) => e.key === "Escape" && setOpen(null)}
      className={className}
    >
      <ul
        className={`flex flex-wrap items-center gap-x-5 gap-y-1 text-[17px] ${listClassName}`}
      >
        {items.map((item) =>
          item.type === "mega" ? (
            <li key={`${item.label}:${item.href}`}>
              <button
                type="button"
                aria-expanded={open === item.label}
                className={`cursor-pointer py-2 ${linkClass(item, isCurrent(pathname, item.href) || open === item.label)}`}
                onMouseEnter={() => show(item.label)}
                onClick={() => setOpen(open === item.label ? null : item.label)}
              >
                {item.label}
              </button>
              {open === item.label ? (
                <MegaPanel
                  item={item}
                  onEnter={cancel}
                  onDone={() => setOpen(null)}
                />
              ) : null}
            </li>
          ) : (
            <li key={`${item.label}:${item.href}`}>
              <Link
                href={item.href}
                aria-current={
                  isCurrent(pathname, item.href) ? "page" : undefined
                }
                onMouseEnter={() => setOpen(null)}
                className={`block py-2 ${linkClass(item, isCurrent(pathname, item.href))}`}
              >
                {item.label}
              </Link>
            </li>
          ),
        )}
      </ul>
    </nav>
  );
}

function MegaPanel({
  item,
  onEnter,
  onDone,
}: {
  item: MegaItem;
  onEnter: () => void;
  onDone: () => void;
}) {
  const features = item.features ?? (item.feature ? [item.feature] : []);
  return (
    <div
      onMouseEnter={onEnter}
      className="absolute inset-x-0 top-full border-t border-b border-border bg-background shadow-[0_24px_40px_-32px] shadow-foreground/40"
    >
      <div className={`${container} flex gap-12 pt-8 pb-12`}>
        <div className="grid flex-1 grid-cols-3 content-start gap-x-8 gap-y-8 xl:grid-cols-4">
          {item.sections.map((section) => (
            <div key={section.title}>
              {section.href ? (
                <Link
                  href={section.href}
                  onClick={onDone}
                  className="font-medium underline-offset-4 hover:underline"
                >
                  {section.title}
                </Link>
              ) : (
                <p className="font-medium">{section.title}</p>
              )}
              <ul className="mt-3 space-y-2">
                {section.items.map((link) => (
                  <li key={`${link.label}:${link.href}`}>
                    <Link
                      href={link.href}
                      onClick={onDone}
                      className="underline-offset-4 hover:underline"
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
            onClick={onDone}
            className="col-span-full underline underline-offset-[5px]"
          >
            See all {item.label.toLowerCase()}
          </Link>
        </div>
        {features.slice(0, 2).map((f) => (
          <Link
            key={f.href}
            href={f.href}
            onClick={onDone}
            className="group block w-60 shrink-0"
          >
            <span className="relative block aspect-4/5 bg-secondary">
              <Image
                src={f.image.src}
                alt={f.image.alt ?? ""}
                fill
                sizes="240px"
                className="object-cover"
              />
            </span>
            <span className="mt-3 block font-medium underline-offset-4 group-hover:underline">
              {f.label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
