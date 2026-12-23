"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { FileText, Search } from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { DisplayCurrencySelector } from "@/features/display-currency/ui/display-currency-selector";
import { filterNavItems } from "@/shared/utils/header-menu";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { openQuote, selectQuoteCount } from "@/store/quoteSlice";
import { selectWishlistCount } from "@/store/wishlistSlice";
import { container, iconButton } from "../../lib/styles";
import { Logo } from "../logo";
import { BagButton, BagPanel } from "./bag-panel";
import { MainNav, navPlaces } from "./main-nav";
import { MobileMenu } from "./mobile-menu";
import { SearchPanel } from "./search-panel";
import { TopBar } from "./top-bar";

/**
 * Adire's header: links, a centred logo, and Search, Account, Saved and
 * Bag as words. Where the links don't fit beside the logo, they get a line
 * of their own.
 */
export function SiteHeader({ config }: { config: StorefrontConfigV1 }) {
  const [searching, setSearching] = useState(false);
  const { data: session } = useSession();
  const dispatch = useAppDispatch();
  const hydrated = useHydrated();
  const saved = useAppSelector(selectWishlistCount);
  const quotes = useAppSelector(selectQuoteCount);

  const nav = config.header?.nav;
  const icons = nav?.icons;
  // The logo already goes home.
  const items = useMemo(
    () =>
      filterNavItems(nav?.items, config.ui?.headerMenu).filter(
        (i) => i.type === "mega" || i.href !== "/",
      ),
    [nav?.items, config.ui?.headerMenu],
  );

  // How tall the header is, for what stays under it as the page scrolls.
  const measure = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const root = document.documentElement.style;
    const watch = new ResizeObserver(() =>
      root.setProperty("--adire-header", `${el.offsetHeight}px`),
    );
    watch.observe(el);
    return () => {
      watch.disconnect();
      root.removeProperty("--adire-header");
    };
  }, []);

  const navAt = navPlaces(items);
  const showSearch = icons?.search !== false;
  const showBag = icons?.cart !== false;
  const word = "hidden py-2 underline-offset-[6px] hover:underline lg:block";

  return (
    <>
      <TopBar topBar={config.header?.topBar} />
      {nav?.enabled === false ? null : (
        <header
          ref={measure}
          className="sticky top-0 z-40 border-b border-border bg-background text-[17px] text-foreground"
        >
          <div className="mx-auto grid h-15 max-w-[100rem] grid-cols-[96px_minmax(0,1fr)_96px] items-center px-2 md:px-6 lg:h-20 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] lg:gap-6 lg:px-12 xl:grid-cols-[minmax(max-content,1fr)_auto_minmax(max-content,1fr)]">
            <div className="flex items-center">
              <MobileMenu items={items} config={config} />
              {navAt.beside ? (
                <MainNav
                  items={items}
                  className={`hidden ${navAt.beside}`}
                  listClassName={navAt.roomy}
                />
              ) : null}
            </div>

            <div className="flex justify-center text-center">
              <Logo
                url={config.theme?.assets?.logoUrl}
                name={config.store?.name ?? ""}
              />
            </div>

            <div className="flex items-center justify-end lg:gap-5 xl:gap-7">
              <div className="hidden lg:block">
                <DisplayCurrencySelector />
              </div>
              {showSearch ? (
                <>
                  <button
                    type="button"
                    onClick={() => setSearching(true)}
                    className={`${word} cursor-pointer`}
                  >
                    Search
                  </button>
                  <button
                    type="button"
                    onClick={() => setSearching(true)}
                    aria-label="Search"
                    className={`${iconButton} lg:hidden`}
                  >
                    <Search className="size-[23px]" strokeWidth={1.5} />
                  </button>
                </>
              ) : null}
              {icons?.account === false ? null : (
                <Link href={session ? "/account" : "/login"} className={word}>
                  {session ? "Account" : "Sign in"}
                </Link>
              )}
              {icons?.wishlist ? (
                <Link href="/wishlist" className={word}>
                  Saved{hydrated && saved > 0 ? `, ${saved}` : ""}
                </Link>
              ) : null}
              {icons?.quote && hydrated && quotes > 0 ? (
                <>
                  <button
                    type="button"
                    onClick={() => dispatch(openQuote())}
                    className={`${word} cursor-pointer`}
                  >
                    Quote, {quotes}
                  </button>
                  <button
                    type="button"
                    onClick={() => dispatch(openQuote())}
                    aria-label={`Quote, ${quotes} items`}
                    className={`${iconButton} lg:hidden`}
                  >
                    <FileText className="size-[23px]" strokeWidth={1.5} />
                  </button>
                </>
              ) : null}
              {showBag ? <BagButton /> : null}
            </div>
          </div>
          {navAt.under ? (
            <div className={`${container} hidden pb-3 ${navAt.under}`}>
              <MainNav
                items={items}
                className="flex justify-center"
                listClassName="xl:gap-x-7"
              />
            </div>
          ) : null}
        </header>
      )}
      <SearchPanel open={searching} onOpenChange={setSearching} items={items} />
      <BagPanel />
    </>
  );
}
