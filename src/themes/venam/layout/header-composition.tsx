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

/** Rendered whether or not the store has configured them — see below. */
const ALWAYS_SHOWN: SocialPlatform[] = ["instagram", "facebook"];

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
  // Instagram and Facebook always render — almost every store has both,
  // and a strip that appears and disappears depending on which fields are
  // filled looks broken rather than configurable. When one has no URL it
  // points at the store's own homepage, so a stray click lands back on
  // the store rather than on somebody else's profile.
  //
  // The rest (X, YouTube, LinkedIn) only appear once they have a real
  // URL: a merchant who doesn't use them shouldn't advertise them.
  const configured = new Map(
    (config?.footer?.social ?? [])
      .filter((s) => (s.platform as string) in SOCIAL_ICON)
      .map((s) => [s.platform as SocialPlatform, s.href?.trim() || ""]),
  );

  const socials: Array<{ platform: SocialPlatform; href: string }> = [
    ...ALWAYS_SHOWN.map((platform) => ({
      platform,
      href: configured.get(platform) || "/",
    })),
    ...[...configured.entries()]
      .filter(([platform, href]) => !ALWAYS_SHOWN.includes(platform) && !!href)
      .map(([platform, href]) => ({ platform, href })),
  ];

  return (
    <>
      {showTopBar ? (
        <div className="bg-primary text-primary-foreground text-xs md:text-sm py-2.5">
          {/* lsahome's height: a slimmer strip, social icons in a box the
              size of the glyph rather than a 32px hit area. */}
          <div className="mx-auto flex w-[95%] max-w-352 items-center justify-center lg:grid lg:grid-cols-[1fr_auto_1fr]">
            {/* Socials sit in the left column on desktop. Hidden below lg:
                the strip has room for the promo text on a phone, and the
                magnetic hover is pointer-only anyway. */}
            <div className="hidden items-center gap-3 lg:col-start-1 lg:flex lg:justify-self-start">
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
                      className="group flex h-4 w-4 items-center justify-center"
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
              {/* A delivery truck suits the store's own line, not a
                  sale from Announcements. */}
              {!topBar?.fromAnnouncements && (
                <Truck className="h-4 w-4 shrink-0" aria-hidden />
              )}
              {firstSlide.text}
              {firstSlide.link && (
                <a
                  href={firstSlide.link.href}
                  data-announcement-id={firstSlide.announcementId}
                  className="underline underline-offset-2 hover:opacity-80"
                >
                  {firstSlide.link.label}
                </a>
              )}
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
