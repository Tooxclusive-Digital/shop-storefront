"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ChevronLeft, FileText, Heart, User } from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { DisplayCurrencySelector } from "@/features/display-currency/ui/display-currency-selector";
import { useHydrated } from "@/shared/hooks/use-hydrated";
import { filterNavItems } from "@/shared/utils/header-menu";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { openQuote, selectQuoteCount } from "@/store/quoteSlice";
import { selectWishlistCount } from "@/store/wishlistSlice";
import { TopBar } from "../../../adire/layout/header/top-bar";
import { isProductPath } from "../../lib/pages";
import { container, iconButton } from "../../lib/styles";
import { Logo } from "../logo";
import { CartButton } from "./cart-button";
import { CartPanel } from "./cart-panel";
import { CategoryBar } from "./category-bar";
import { menuItems, type MenuCategory } from "./menu";
import { Place } from "./place";
import { SearchBox } from "./search-box";
import { TabBar } from "./tab-bar";

/** Back to where the shopper was in this shop, or home if they just came. */
function BackButton() {
  const router = useRouter();
  const pathname = usePathname();
  const from = useRef(pathname);
  const moved = useRef(false);
  useEffect(() => {
    if (from.current !== pathname) moved.current = true;
  }, [pathname]);

  return (
    <button
      type="button"
      aria-label="Back"
      onClick={() => (moved.current ? router.back() : router.push("/"))}
      className={`${iconButton} -ml-2.5 text-current! lg:hidden`}
    >
      <ChevronLeft className="size-[26px]" strokeWidth={2} aria-hidden />
    </button>
  );
}

/**
 * Balogun's header: a band in the shop's colour with the search always
 * open in it, and the shop's categories under that. On a phone the menu
 * is the bar at the bottom of the screen, and only search stays on top.
 */
export function SiteHeader({
  config,
  categories,
}: {
  config: StorefrontConfigV1;
  categories: MenuCategory[];
}) {
  const pathname = usePathname();
  const { data: session } = useSession();
  const dispatch = useAppDispatch();
  const hydrated = useHydrated();
  const saved = useAppSelector(selectWishlistCount);
  const quotes = useAppSelector(selectQuoteCount);

  const nav = config.header?.nav;
  const icons = nav?.icons;
  const items = useMemo(
    () =>
      menuItems(
        // The logo already goes home.
        filterNavItems(nav?.items, config.ui?.headerMenu).filter(
          (i) => i.type === "mega" || i.href !== "/",
        ),
        categories,
      ),
    [nav?.items, config.ui?.headerMenu, categories],
  );

  // How tall the band is, for what stays under it as the page scrolls.
  const measure = useCallback((el: HTMLElement | null) => {
    if (!el) return;
    const root = document.documentElement.style;
    const watch = new ResizeObserver(() =>
      root.setProperty("--balogun-header", `${el.offsetHeight}px`),
    );
    watch.observe(el);
    return () => {
      watch.disconnect();
      root.removeProperty("--balogun-header");
    };
  }, []);

  const home = pathname === "/";
  const showSearch = icons?.search !== false;
  const showCart = icons?.cart !== false;
  const hasQuotes = !!icons?.quote && hydrated && quotes > 0;
  // With no search to show, the shop's name is the top of every page.
  const slim = !home && showSearch;
  const name = config.store?.name ?? "";
  const link =
    "hidden items-center gap-2 whitespace-nowrap underline-offset-4 hover:underline lg:flex";

  return (
    <>
      <TopBar
        topBar={config.header?.topBar}
        className="bg-secondary text-secondary-foreground"
        within={container}
      />
      {nav?.enabled === false ? null : (
        // Its two parts belong to the page, so the band can stay at the
        // top while the categories scroll away with it.
        <header className="contents">
          <div
            ref={measure}
            className={`sticky z-40 bg-primary text-[15px] font-medium text-primary-foreground lg:top-0 ${
              // On a phone's home page the name scrolls away and the
              // search stays.
              slim || !showSearch ? "top-0" : "-top-12"
            }`}
          >
            <div
              className={`${container} flex items-center lg:grid lg:h-20 lg:grid-cols-[auto_minmax(0,1fr)_auto] lg:gap-7 lg:py-0 xl:gap-9 ${
                slim
                  ? "h-15 gap-1.5"
                  : "flex-wrap gap-x-4 gap-y-2.5 pt-3 pb-3.5"
              }`}
            >
              <div
                className={`flex h-9 min-w-0 items-center lg:h-auto ${
                  slim ? "max-lg:hidden" : "max-lg:flex-1"
                }`}
              >
                <Logo
                  url={config.theme?.assets?.logoUrl}
                  name={name}
                  plain={config.ui?.account?.headerNav?.logoPlate === false}
                />
              </div>

              {slim ? <BackButton /> : null}

              {showSearch ? (
                <SearchBox
                  categories={categories}
                  storeName={name}
                  slim={slim}
                  className={`w-full lg:max-w-[760px] ${
                    slim ? "max-lg:flex-1" : "max-lg:order-last"
                  }`}
                />
              ) : (
                <span className="hidden lg:block" />
              )}

              <div
                className={`flex shrink-0 items-center gap-4 lg:gap-5 xl:gap-7 ${
                  slim ? "" : "max-lg:max-w-[55%]"
                }`}
              >
                <Place
                  config={config}
                  className={`${slim ? "hidden" : "flex"} text-[15px] lg:hidden xl:flex`}
                />
                <div className={slim ? "hidden lg:block" : "empty:hidden"}>
                  <DisplayCurrencySelector className="text-current hover:bg-primary-foreground/15" />
                </div>
                {icons?.account === false ? null : (
                  <Link href={session ? "/account" : "/login"} className={link}>
                    <User
                      className="size-[21px]"
                      strokeWidth={1.7}
                      aria-hidden
                    />
                    {session ? "Account" : "Sign in"}
                  </Link>
                )}
                {icons?.wishlist ? (
                  <Link href="/wishlist" className={link}>
                    <Heart
                      className="size-[21px]"
                      strokeWidth={1.7}
                      aria-hidden
                    />
                    Saved{hydrated && saved > 0 ? `, ${saved}` : ""}
                  </Link>
                ) : null}
                {hasQuotes ? (
                  <button
                    type="button"
                    onClick={() => dispatch(openQuote())}
                    aria-label={`Quote, ${quotes} items`}
                    className="flex min-h-11 cursor-pointer items-center gap-2 underline-offset-4 hover:underline"
                  >
                    <FileText
                      className="size-[21px]"
                      strokeWidth={1.7}
                      aria-hidden
                    />
                    <span className="hidden lg:inline">Quote, {quotes}</span>
                  </button>
                ) : null}
                {showCart ? (
                  <CartButton onPhone={isProductPath(pathname)} />
                ) : null}
              </div>
            </div>
          </div>
          <CategoryBar items={items} />
        </header>
      )}
      <CartPanel />
      <TabBar config={config} items={items} categories={categories} />
    </>
  );
}
