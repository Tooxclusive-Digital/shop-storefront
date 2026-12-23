"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useSession } from "next-auth/react";
import { ChevronLeft, ChevronRight, Menu, Search, X } from "lucide-react";
import type { NavItem } from "@/config/types/header-types";
import type { StorefrontConfigV1 } from "@/config/types/types";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/sheet";
import { useAppSelector } from "@/store/hooks";
import { isSaleName } from "../../lib/names";
import { iconButton, saleText } from "../../lib/styles";
import { Logo } from "../logo";
import { getMenuCategories } from "./menu-categories";

type MegaItem = Extract<NavItem, { type: "mega" }>;

const slugOf = (href: string) =>
  href.match(/^\/collections\/(?:hubs\/)?([^/?#]+)/)?.[1];

/** The phone menu: a full screen with search, the links and their photos. */
export function MobileMenu({
  items,
  config,
}: {
  items: NavItem[];
  config: StorefrontConfigV1;
}) {
  const [open, setOpen] = useState(false);
  const [inside, setInside] = useState<MegaItem | null>(null);
  const [q, setQ] = useState("");
  const router = useRouter();
  const { data: session } = useSession();
  const rules = useAppSelector((s) => s.runtimeConfig.ui.account.headerNav);

  const { data: categories } = useQuery({
    queryKey: ["adire-menu-categories"],
    queryFn: () => getMenuCategories(),
    enabled: open,
    staleTime: 5 * 60 * 1000,
  });
  const bySlug = new Map((categories ?? []).map((c) => [c.slug, c]));

  const icons = config.header?.nav?.icons;
  const close = () => setOpen(false);

  const extras = [
    ...(icons?.account === false
      ? []
      : session
        ? [{ label: "Your account", href: "/account" }]
        : [
            { label: "Sign in", href: "/login" },
            { label: "Create an account", href: "/register" },
          ]),
    ...(rules.showWishlistIcon || icons?.wishlist
      ? [{ label: "Saved items", href: "/wishlist" }]
      : []),
    ...(rules.showOurStoresIcon
      ? [{ label: "Our stores", href: "/stores" }]
      : []),
    ...(config.header?.nav?.mobile?.extraLinks ?? []),
  ].filter((l, i, all) => all.findIndex((x) => x.href === l.href) === i);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    router.push(`/search?q=${encodeURIComponent(q.trim())}`);
    close();
  };

  const row =
    "flex min-h-[62px] w-full items-center gap-3.5 border-b border-border text-left text-[21px]";

  return (
    <Sheet
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setInside(null);
      }}
    >
      <SheetTrigger className={`${iconButton} lg:hidden`} aria-label="Menu">
        <Menu className="size-6" strokeWidth={1.5} />
      </SheetTrigger>
      <SheetContent
        side="left"
        hideClose
        aria-describedby={undefined}
        className="w-full max-w-none gap-0 border-0 bg-background text-[17px] text-foreground sm:max-w-md"
      >
        <SheetTitle className="sr-only">Menu</SheetTitle>
        <div className="grid grid-cols-[44px_1fr_44px] items-center px-2 py-2">
          {inside ? (
            <button
              type="button"
              className={iconButton}
              aria-label="Back to the menu"
              onClick={() => setInside(null)}
            >
              <ChevronLeft className="size-6" strokeWidth={1.5} />
            </button>
          ) : (
            <SheetClose className={iconButton} aria-label="Close menu">
              <X className="size-6" strokeWidth={1.5} />
            </SheetClose>
          )}
          <div className="flex justify-center text-center">
            {inside ? (
              <p className="text-[19px] font-medium">{inside.label}</p>
            ) : (
              <Logo
                url={config.theme?.assets?.logoUrl}
                name={config.store?.name ?? ""}
                onClick={close}
              />
            )}
          </div>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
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
                      className="flex min-h-12 items-center border-b border-border text-[19px]"
                    >
                      {link.label}
                    </Link>
                  ))}
                </div>
              ))}
            </>
          ) : (
            <>
              {icons?.search === false ? null : (
                <form role="search" onSubmit={search} className="pb-3">
                  <label className="flex h-[50px] items-center gap-2.5 rounded-[var(--radius)] border border-foreground/30 px-3.5 focus-within:border-foreground">
                    <Search className="size-5 shrink-0" strokeWidth={1.5} />
                    <span className="sr-only">Search</span>
                    <input
                      type="search"
                      enterKeyHint="search"
                      value={q}
                      onChange={(e) => setQ(e.target.value)}
                      placeholder="What are you looking for?"
                      className="min-w-0 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted-foreground"
                    />
                  </label>
                </form>
              )}
              <ul>
                {items.map((item) => {
                  const category = bySlug.get(slugOf(item.href) ?? "");
                  const inner = (
                    <>
                      {category?.imageUrl ? (
                        <Image
                          src={category.imageUrl}
                          alt=""
                          width={104}
                          height={104}
                          className="size-13 shrink-0 object-cover object-[50%_20%]"
                        />
                      ) : null}
                      <span className="min-w-0 flex-1">{item.label}</span>
                      {category?.productCount ? (
                        <span className="text-[16px] text-muted-foreground">
                          {category.productCount}
                        </span>
                      ) : null}
                      <ChevronRight
                        className="size-[18px] shrink-0"
                        strokeWidth={1.5}
                      />
                    </>
                  );
                  return (
                    <li
                      key={`${item.label}:${item.href}`}
                      className={isSaleName(item.label) ? saleText : ""}
                    >
                      {item.type === "mega" ? (
                        <button
                          type="button"
                          className={`${row} cursor-pointer`}
                          onClick={() => setInside(item)}
                        >
                          {inner}
                        </button>
                      ) : (
                        <Link href={item.href} onClick={close} className={row}>
                          {inner}
                        </Link>
                      )}
                    </li>
                  );
                })}
              </ul>
            </>
          )}
        </div>

        {extras.length ? (
          <ul className="grid grid-cols-2 gap-x-4 bg-secondary px-4 pt-3 pb-[max(1rem,env(safe-area-inset-bottom))] text-secondary-foreground">
            {extras.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={close}
                  className="flex min-h-11 items-center"
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
