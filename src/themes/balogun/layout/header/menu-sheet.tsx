"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import type { NavItem } from "@/config/types/header-types";
import type { StorefrontConfigV1 } from "@/config/types/types";
import type { StorefrontCategory } from "@/features/Collections/actions/get-collections";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "@/shared/ui/sheet";
import { categoryHref, mainCategories } from "../../../adire/lib/categories";
import { isSaleName } from "../../../adire/lib/names";
import { useReturnFocus } from "../../../adire/lib/use-return-focus";
import { heading, iconButton, photoCorners } from "../../lib/styles";
import type { MenuCategory, MenuItem } from "./menu";
import { placeOf } from "./place";

type MegaItem = Extract<NavItem, { type: "mega" }>;

const row =
  "flex min-h-[72px] w-full items-center gap-3.5 border-b border-border py-2 text-left text-[17px] font-semibold";

/**
 * Everything in the shop's menu, over a phone's screen: the categories
 * with their photos, then its other pages.
 */
export function MenuSheet({
  open,
  onOpenChange,
  config,
  items,
  categories,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  config: StorefrontConfigV1;
  items: MenuItem[];
  categories: MenuCategory[];
}) {
  const focus = useReturnFocus();
  const [inside, setInside] = useState<MegaItem | null>(null);
  const { data: session } = useSession();
  const icons = config.header?.nav?.icons;
  const place = placeOf(config);
  const close = () => onOpenChange(false);

  // The menu's own categories first, then any it leaves out.
  const named = new Set(items.map((i) => i.category?.slug));
  const shop = items.filter((i) => i.category || isSaleName(i.label));
  const rest: MenuItem[] = mainCategories(categories as StorefrontCategory[])
    .filter((c) => !named.has(c.slug) && c.productCount !== 0)
    .map((c) => ({ label: c.name, href: categoryHref(c), category: c }));
  const pages = items.filter((i) => !shop.includes(i));

  const links = [
    ...pages
      .filter((p) => p.type !== "mega")
      .map(({ label, href }) => ({ label, href })),
    ...(icons?.account === false
      ? []
      : session
        ? [{ label: "Your account", href: "/account" }]
        : [
            { label: "Sign in", href: "/login" },
            { label: "Create an account", href: "/register" },
          ]),
    ...(place?.href ? [{ label: place.text, href: place.href }] : []),
    ...(config.header?.nav?.mobile?.extraLinks ?? []),
  ].filter((l, i, all) => all.findIndex((x) => x.href === l.href) === i);

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        onOpenChange(next);
        if (!next) setInside(null);
      }}
    >
      <SheetContent
        {...focus}
        side="left"
        hideClose
        aria-describedby={undefined}
        className="w-full max-w-none gap-0 border-0 bg-background text-[16px] text-foreground sm:max-w-md"
      >
        <div className="flex items-center justify-between py-2 pr-1.5 pl-3.5">
          {inside ? (
            <button
              type="button"
              onClick={() => setInside(null)}
              className="-ml-2 flex min-h-11 cursor-pointer items-center gap-1"
            >
              <ChevronLeft className="size-6" strokeWidth={2} aria-hidden />
              <SheetTitle className={`${heading} text-[24px]`}>
                {inside.label}
              </SheetTitle>
            </button>
          ) : (
            <SheetTitle className={`${heading} text-[24px]`}>
              Categories
            </SheetTitle>
          )}
          <SheetClose className={iconButton} aria-label="Close">
            <X className="size-6" strokeWidth={1.8} />
          </SheetClose>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-3.5 pb-8">
          {inside ? (
            <>
              <Link href={inside.href} onClick={close} className={row}>
                All {inside.label.toLowerCase()}
              </Link>
              {inside.sections.map((section) => (
                <div key={section.title} className="pt-5">
                  <p className="text-[15px] text-muted-foreground">
                    {section.title}
                  </p>
                  {section.items.map((link) => (
                    <Link
                      key={`${link.label}:${link.href}`}
                      href={link.href}
                      onClick={close}
                      className="flex min-h-12 items-center border-b border-border text-[17px] font-medium"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              ))}
            </>
          ) : (
            <>
              <ul>
                {[
                  ...shop,
                  ...rest,
                  ...pages.filter((p) => p.type === "mega"),
                ].map((item) => {
                  const look = (
                    <>
                      {isSaleName(item.label) ? (
                        <span
                          aria-hidden
                          className={`grid size-14 shrink-0 place-items-center bg-accent text-[22px] font-extrabold text-accent-foreground ${photoCorners}`}
                        >
                          %
                        </span>
                      ) : item.category?.imageUrl ? (
                        <Image
                          src={item.category.imageUrl}
                          alt=""
                          width={112}
                          height={112}
                          className={`size-14 shrink-0 object-cover object-[50%_20%] ${photoCorners}`}
                        />
                      ) : (
                        <span
                          className={`size-14 shrink-0 bg-secondary ${photoCorners}`}
                        />
                      )}
                      <span className="min-w-0 flex-1">{item.label}</span>
                      {item.category?.productCount ? (
                        <span className="text-[15px] font-normal text-muted-foreground">
                          {item.category.productCount}
                        </span>
                      ) : null}
                      <ChevronRight
                        className="size-[18px] shrink-0"
                        strokeWidth={1.8}
                        aria-hidden
                      />
                    </>
                  );
                  return (
                    <li key={`${item.label}:${item.href}`}>
                      {item.type === "mega" ? (
                        <button
                          type="button"
                          className={`${row} cursor-pointer`}
                          onClick={() => setInside(item)}
                        >
                          {look}
                        </button>
                      ) : (
                        <Link href={item.href} onClick={close} className={row}>
                          {look}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
              <ul className="grid grid-cols-2 gap-x-4 pt-4">
                {links.map((l) => (
                  <li key={l.href}>
                    <Link
                      href={l.href}
                      onClick={close}
                      className="flex min-h-11 items-center font-medium"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
