"use client";

import Link from "next/link";
import Image from "next/image";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { SocialIcon } from "@/themes/modave/layout/Footer/social-icons";
import { withoutEmptyShop } from "./shop-links";

type Props = {
  config: StorefrontConfigV1;
  footer: StorefrontConfigV1["footer"];
};

// Calla's footer: a dark band in the theme's secondary colour, the store
// name large in the heading face, then the merchant's link columns and
// contact lines. Same footer data as every theme. Its own bottom bar,
// because modave's CopyrightBar is coloured for a primary-coloured band.
export function Footer({ config, footer }: Props) {
  if (!footer) return null;

  const year = new Date().getFullYear();
  // An icon with nowhere to go is left out, not linked to nothing.
  const social = (footer.social ?? []).filter((s) => s.href?.trim());
  const columns = (footer.columns ?? [])
    .map((col) => ({ ...col, links: withoutEmptyShop(col.links, config) }))
    .filter((col) => col.links.length > 0);

  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-14 md:px-10 md:py-20">
        <div className="grid gap-10 md:grid-cols-[2fr_repeat(3,minmax(0,1fr))]">
          <div className="space-y-4">
            {/* The name, not the logo: a logo made for a light page can
                vanish on this dark band. */}
            <Link
              href="/"
              className="inline-block font-heading text-5xl leading-none md:text-6xl"
            >
              {config.store.name}
            </Link>
            {footer.brand?.blurb && (
              <p className="max-w-sm text-[15px] leading-relaxed opacity-80">
                {footer.brand.blurb}
              </p>
            )}
            {social.length > 0 && (
              <div className="flex items-center gap-4 pt-2">
                {social.map((s) => (
                  <Link
                    key={`${s.platform}:${s.href}`}
                    href={s.href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={s.platform}
                    className="opacity-80 transition hover:opacity-100"
                  >
                    <SocialIcon platform={s.platform} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {columns.map((col) => (
            <div key={col.title} className="space-y-3">
              <h2 className="text-xs uppercase tracking-[0.14em] opacity-70">
                {col.title}
              </h2>
              <ul className="space-y-2 text-[15px]">
                {col.links.map((link) => (
                  <li key={`${link.href}:${link.label}`}>
                    <Link href={link.href} className="hover:opacity-80">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {footer.contacts?.lines?.length ? (
            <div className="space-y-3">
              <h2 className="text-xs uppercase tracking-[0.14em] opacity-70">
                {footer.contacts.title ?? "Contact"}
              </h2>
              <div className="space-y-2 text-[15px]">
                {footer.contacts.lines.map((line, i) => (
                  <p key={`${line}:${i}`}>{line}</p>
                ))}
              </div>
            </div>
          ) : null}
        </div>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-secondary-foreground/20 pt-6 text-sm opacity-80 sm:flex-row">
          <p>
            © {year} {config.store.name}
          </p>
          <p className="flex items-center gap-1.5">
            <span>Powered by</span>
            <a
              href="https://salescenta.com"
              target="_blank"
              rel="noopener"
              aria-label="SalesCenta — visit salescenta.com"
              className="inline-flex items-center"
            >
              <Image
                src="/images/logo/salescenta-logo.png"
                alt="SalesCenta"
                width={90}
                height={20}
                className="h-4 w-auto object-contain brightness-0 invert"
              />
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
