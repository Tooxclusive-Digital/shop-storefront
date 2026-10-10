"use client";

import Link from "next/link";
import Image from "next/image";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { SocialIcon } from "@/themes/modave/layout/Footer/social-icons";
import CopyrightBar from "@/themes/modave/layout/Footer/copyright-bar";

type Props = {
  config: StorefrontConfigV1;
  footer: StorefrontConfigV1["footer"];
};

// Calla's footer: a dark band in the theme's secondary colour, the store
// name large in the heading face, then the merchant's link columns and
// contact lines. Same footer data as every theme; CopyrightBar and
// SocialIcon are the generic modave pieces.
export function Footer({ config, footer }: Props) {
  if (!footer) return null;

  const year = new Date().getFullYear();
  const leftText = footer.bottomBar?.leftText?.replace("{year}", String(year));
  const logoUrl = config?.theme?.assets?.logoUrl || footer.brand?.logoUrl;

  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="mx-auto flex max-w-7xl flex-col gap-12 px-4 py-14 md:px-10 md:py-20">
        <div className="grid gap-10 md:grid-cols-[2fr_repeat(3,minmax(0,1fr))]">
          <div className="space-y-4">
            <Link href="/" className="inline-block">
              {logoUrl ? (
                <Image
                  src={logoUrl}
                  alt={config.store.name}
                  width={160}
                  height={64}
                  className="h-auto w-40 brightness-0 invert"
                />
              ) : (
                <span className="font-heading text-5xl leading-none md:text-6xl">
                  {config.store.name}
                </span>
              )}
            </Link>
            {footer.brand?.blurb && (
              <p className="max-w-sm text-[15px] leading-relaxed opacity-80">
                {footer.brand.blurb}
              </p>
            )}
            {!!footer.social?.length && (
              <div className="flex items-center gap-4 pt-2">
                {footer.social.map((s) => (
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

          {footer.columns?.map((col) => (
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

        <CopyrightBar
          leftText={leftText}
          payments={footer.bottomBar?.payments}
          year={year}
          config={config}
        />
      </div>
    </footer>
  );
}
