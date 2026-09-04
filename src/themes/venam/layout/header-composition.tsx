"use client";

import Link from "next/link";
import {
  Truck,
  Facebook,
  Instagram,
  Youtube,
  Twitter,
  Linkedin,
} from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { Magnetic } from "@/shared/animations";
import { SiteHeader } from "./site-header";
import { TopBarAccount } from "./top-bar-account";

type Props = { config: StorefrontConfigV1 };

const SOCIAL_ICON = {
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  twitter: Twitter,
  linkedin: Linkedin,
} as const;

type SocialPlatform = keyof typeof SOCIAL_ICON;

/**
 * Venam's header: an optional promo strip above the sticky nav row. The
 * strip renders in normal document flow and scrolls away with the page;
 * only the nav row below it stays pinned.
 *
 * Unlike lsahome's equivalent there's no hardcoded "Our Stores" link —
 * venam is a general-purpose theme, so nothing in it points at a route
 * one particular merchant happens to have.
 */
export function HeaderComposition({ config }: Props) {
  const topBar = config?.header?.topBar;
  const firstSlide = topBar?.slides?.[0];
  const showTopBar = !!(topBar?.enabled && firstSlide);

  // Reuses the footer's social links rather than introducing a second
  // place to configure the same URLs.
  //
  // An unconfigured platform keeps its icon but points at the store's own
  // homepage rather than at the bare social network — a merchant who
  // hasn't filled these in still gets a complete-looking strip, and a
  // stray click lands back on their store instead of on somebody else's
  // Facebook page.
  const socials = config?.footer?.social
    ?.filter((s) => (s.platform as string) in SOCIAL_ICON)
    .map((s) => ({
      platform: s.platform as SocialPlatform,
      href: s.href || "/",
    }));

  return (
    <>
      {showTopBar ? (
        <div className="bg-primary text-primary-foreground text-xs md:text-sm py-3.5">
          <div className="mx-auto flex w-[95%] max-w-352 items-center justify-center lg:grid lg:grid-cols-[1fr_auto_1fr]">
            {/* Socials sit in the left column on desktop. Hidden below lg:
                the strip has room for the promo text on a phone, and the
                magnetic hover is pointer-only anyway. */}
            <div className="hidden items-center gap-1 lg:col-start-1 lg:flex lg:justify-self-start">
              {socials?.map(({ platform, href }) => {
                const Icon = SOCIAL_ICON[platform];
                const isExternal = href !== "/";
                return (
                  <Magnetic key={platform} strength={0.4} radius={40}>
                    <Link
                      href={href}
                      // Only a real, configured URL leaves the site — the
                      // "/" fallback is internal, so it shouldn't open a
                      // new tab.
                      {...(isExternal
                        ? { target: "_blank", rel: "noreferrer noopener" }
                        : {})}
                      aria-label={platform}
                      className="group flex h-8 w-8 items-center justify-center"
                    >
                      {/* The lift is on the icon, not the link box, so the
                          hit area stays put while the glyph rises. */}
                      <Icon
                        className="h-4 w-4 transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-0.5"
                        aria-hidden
                      />
                    </Link>
                  </Magnetic>
                );
              })}
            </div>

            <div className="flex items-center gap-2 lg:col-start-2 lg:justify-self-center">
              <Truck className="h-4 w-4 shrink-0" aria-hidden />
              {firstSlide.text}
            </div>

            {/* Account links live here — the slot lsahome used for a
                hardcoded "Our Stores" link. Also balances the grid so the
                promo text stays optically centred. */}
            <div className="hidden lg:flex lg:col-start-3 lg:justify-self-end">
              <TopBarAccount />
            </div>
          </div>
        </div>
      ) : null}

      <header className="sticky top-0 z-40 bg-background border-b">
        <SiteHeader config={config} />
      </header>
    </>
  );
}
