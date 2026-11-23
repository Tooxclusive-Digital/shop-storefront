"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Truck,
  MapPin,
  Facebook,
  Instagram,
  Youtube,
  Twitter,
  Linkedin,
} from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { Magnetic } from "@/shared/animations";
import { SiteHeader } from "./site-header";

type Props = { config: StorefrontConfigV1 };

const SOCIAL_ICON = {
  facebook: Facebook,
  instagram: Instagram,
  youtube: Youtube,
  twitter: Twitter,
  linkedin: Linkedin,
} as const;

type SocialPlatform = keyof typeof SOCIAL_ICON;

/** Shown when the store config carries no `footer.social` — keeps the
 *  strip from collapsing to an empty column on an unconfigured store. */
const FALLBACK_SOCIALS: Array<{ platform: SocialPlatform; href: string }> = [
  { platform: "facebook", href: "https://facebook.com" },
  { platform: "instagram", href: "https://instagram.com" },
  { platform: "youtube", href: "https://youtube.com" },
];

/**
 * lsahome's header: an optional top promo strip (first slide only — no
 * carousel this pass) above the main nav row. The strip renders in normal
 * document flow and scrolls away with the page; only the nav row below it
 * is sticky.
 *
 * The strip is left off product pages, so the product starts right
 * under the nav row; every other page keeps it.
 */
export function HeaderComposition({ config }: Props) {
  const pathname = usePathname();
  const isProductPage = !!pathname?.startsWith("/products/");
  const topBar = config?.header?.topBar;
  const firstSlide = topBar?.slides?.[0];
  const showTopBar = !!(topBar?.enabled && firstSlide) && !isProductPage;

  // Reuses the footer's social links rather than introducing a second
  // place to configure the same URLs.
  const configured = config?.footer?.social?.filter(
    (s): s is { platform: SocialPlatform; href: string } =>
      s.platform in SOCIAL_ICON && !!s.href,
  );
  const socials = configured?.length ? configured : FALLBACK_SOCIALS;

  return (
    <>
      {showTopBar ? (
        <div className="bg-primary text-primary-foreground text-xs md:text-sm py-2.5">
          <div className="mx-auto flex w-[95%] max-w-352 items-center justify-between lg:grid lg:grid-cols-[1fr_auto_1fr]">
            {/* Socials sit in the left column on desktop. Hidden below lg:
                the strip has room for the promo text and one link on a
                phone, and the magnetic hover is pointer-only anyway. */}
            <div className="hidden items-center gap-1 lg:col-start-1 lg:flex lg:justify-self-start">
              {socials.map(({ platform, href }) => {
                const Icon = SOCIAL_ICON[platform];
                return (
                  <Magnetic key={platform} strength={0.4} radius={40}>
                    <Link
                      href={href}
                      target="_blank"
                      rel="noreferrer noopener"
                      aria-label={platform}
                      className="group flex h-4 w-4 cursor-pointer items-center justify-center"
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
                <Truck className="h-4 w-4 shrink-0 " aria-hidden />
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

            <Link
              href="/pages/our-stores"
              className="flex items-center gap-1.5 font-medium hover:underline lg:col-start-3 lg:justify-self-end"
            >
              <MapPin className="h-4 w-4" />
              Our Stores
            </Link>
          </div>
        </div>
      ) : null}

      <header className="sticky top-0 z-40 bg-background border-b">
        <SiteHeader config={config} />
      </header>
    </>
  );
}
