"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { NavItem } from "@/config/types/header-types";
import { isSaleName } from "../../../adire/lib/names";
import { container, photoCorners, slides, textLink } from "../../lib/styles";
import type { MenuItem } from "./menu";

type MegaItem = Extract<NavItem, { type: "mega" }>;

const clean = (p: string) => p.split(/[?#]/)[0].replace(/\/+$/, "") || "/";

const isCurrent = (pathname: string, href: string) => {
  const target = clean(href);
  return target === "/"
    ? pathname === "/"
    : pathname === target || pathname.startsWith(`${target}/`);
};

/** The screens the bar is laid out for: its room there, and the class. */
const SCREENS = [
  { room: 940, photos: "block" },
  { room: 1200, photos: "hidden xl:block" },
  { room: 1360, photos: "hidden min-[90rem]:block" },
  { room: 1520, photos: "hidden min-[100rem]:block" },
];

/**
 * From how wide a screen the photos fit beside the names. Counted from the
 * letters, so the bar is the same on the server and never jumps. Past
 * that, the bar slides.
 */
function photosFrom(items: MenuItem[]) {
  const width = items.reduce(
    (w, i) => w + i.label.length * 8.3 + 20 + (i.category?.imageUrl ? 50 : 0),
    0,
  );
  return SCREENS.find((s) => width <= s.room)?.photos ?? "hidden";
}

/** A laptop's menu: the shop's categories with their photos, in one line. */
export function CategoryBar({ items }: { items: MenuItem[] }) {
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
  useEffect(() => cancel, []);

  if (!items.length) return null;
  const photos = photosFrom(items);
  const panel = items.find(
    (i): i is MenuItem & MegaItem => i.type === "mega" && i.label === open,
  );

  const look = (item: MenuItem) => {
    if (isSaleName(item.label))
      return `${photoCorners} my-auto bg-accent px-4 py-[9px] leading-tight font-bold text-accent-foreground hover:brightness-95`;
    const here = isCurrent(pathname, item.href) || open === item.label;
    return `flex h-17 items-center gap-2.5 px-1.5 underline-offset-4 hover:underline ${
      here ? "shadow-[inset_0_-3px_0_var(--primary)]" : ""
    }`;
  };

  return (
    <nav
      aria-label="Categories"
      onMouseLeave={closeSoon}
      onKeyDown={(e) => e.key === "Escape" && setOpen(null)}
      className="relative z-30 hidden border-b border-border bg-background text-[16px] font-medium text-foreground lg:block"
    >
      <ul
        className={`${container} flex h-17 items-center gap-2 ${slides} ${
          items.length > 6 ? "justify-between" : "gap-5"
        }`}
      >
        {items.map((item) => {
          const inside = (
            <>
              {item.category?.imageUrl && !isSaleName(item.label) ? (
                <Image
                  src={item.category.imageUrl}
                  alt=""
                  width={80}
                  height={80}
                  className={`size-10 object-cover object-[50%_20%] ${photoCorners} ${photos}`}
                />
              ) : null}
              <span className="whitespace-nowrap">{item.label}</span>
            </>
          );
          return (
            <li key={`${item.label}:${item.href}`} className="flex shrink-0">
              {item.type === "mega" ? (
                <button
                  type="button"
                  aria-expanded={open === item.label}
                  className={`cursor-pointer ${look(item)}`}
                  onMouseEnter={() => {
                    cancel();
                    setOpen(item.label);
                  }}
                  onClick={() =>
                    setOpen(open === item.label ? null : item.label)
                  }
                >
                  {inside}
                </button>
              ) : (
                <Link
                  href={item.href}
                  aria-current={
                    isCurrent(pathname, item.href) ? "page" : undefined
                  }
                  onMouseEnter={() => setOpen(null)}
                  className={look(item)}
                >
                  {inside}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      {panel ? (
        <Panel item={panel} onEnter={cancel} onDone={() => setOpen(null)} />
      ) : null}
    </nav>
  );
}

/** What is inside one of the menu's links, under the bar. */
function Panel({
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
      className="absolute inset-x-0 top-full border-y border-border bg-background shadow-[0_24px_40px_-32px] shadow-foreground/40"
    >
      <div className={`${container} flex gap-10 pt-7 pb-10`}>
        <div className="grid flex-1 grid-cols-3 content-start gap-8 xl:grid-cols-4">
          {item.sections.map((section) => (
            <div key={section.title}>
              {section.href ? (
                <Link
                  href={section.href}
                  onClick={onDone}
                  className="font-bold underline-offset-4 hover:underline"
                >
                  {section.title}
                </Link>
              ) : (
                <p className="font-bold">{section.title}</p>
              )}
              <ul className="mt-2.5 space-y-2 font-normal">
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
            className={`${textLink} col-span-full`}
          >
            See all {item.label.toLowerCase()}
          </Link>
        </div>
        {features.slice(0, 2).map((f) => (
          <Link
            key={f.href}
            href={f.href}
            onClick={onDone}
            className="group block w-56 shrink-0"
          >
            <span
              className={`relative block aspect-5/6 overflow-hidden bg-secondary ${photoCorners}`}
            >
              <Image
                src={f.image.src}
                alt={f.image.alt ?? ""}
                fill
                sizes="224px"
                className="object-cover"
              />
            </span>
            <span className="mt-2.5 block font-semibold underline-offset-4 group-hover:underline">
              {f.label}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
