"use client";

import Link from "next/link";
import Image from "next/image";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { withoutEmptyShop } from "@/themes/calla/layout/shop-links";

type Props = {
  config: StorefrontConfigV1;
  footer: StorefrontConfigV1["footer"];
};

const SOCIAL_LABEL: Record<string, string> = {
  instagram: "Instagram",
  facebook: "Facebook",
  twitter: "X",
  linkedin: "LinkedIn",
  youtube: "YouTube",
  tiktok: "TikTok",
  whatsapp: "WhatsApp",
};

const LABEL =
  "mb-2.5 text-[13px] font-semibold tracking-[0.08em] uppercase text-muted-foreground";

/**
 * Clair de Lune's footer: a light band, the store's name and blurb, the
 * merchant's link columns, their social accounts as words, then the
 * copyright line. Same footer data as every theme.
 */
export function Footer({ config, footer }: Props) {
  if (!footer) return null;

  const year = new Date().getFullYear();
  const columns = (footer.columns ?? [])
    .map((col) => ({ ...col, links: withoutEmptyShop(col.links, config) }))
    .filter((col) => col.links.length > 0);
  // An account with nowhere to go is left out.
  const social = (footer.social ?? []).filter((s) => s.href?.trim());

  return (
    <footer className="bg-secondary text-secondary-foreground">
      <div className="mx-auto max-w-300 px-4 pt-14 pb-10 md:px-8 md:pt-16">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
          <div className="col-span-2 space-y-3 md:col-span-1">
            <Link href="/" className="block text-xl font-bold tracking-tight">
              {config.store.name}
            </Link>
            {footer.brand?.blurb ? (
              <p className="max-w-xs text-[15px] leading-relaxed">
                {footer.brand.blurb}
              </p>
            ) : null}
            {footer.contacts?.lines?.map((line, i) => (
              <p key={`${line}:${i}`} className="text-[15px]">
                {line}
              </p>
            ))}
          </div>

          {columns.map((col) => (
            <div key={col.title}>
              <h2 className={LABEL}>{col.title}</h2>
              <ul className="space-y-2.5 text-[15px]">
                {col.links.map((link) => (
                  <li key={`${link.href}:${link.label}`}>
                    <Link href={link.href} className="hover:text-foreground">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {social.length ? (
            <div>
              <h2 className={LABEL}>Follow</h2>
              <ul className="space-y-2.5 text-[15px]">
                {social.map((s) => (
                  <li key={`${s.platform}:${s.href}`}>
                    <a
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      className="hover:text-foreground"
                    >
                      {SOCIAL_LABEL[s.platform] ?? s.platform}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </div>

        <div className="mt-12 flex flex-col justify-between gap-3 border-t border-border pt-6 text-sm text-muted-foreground sm:flex-row">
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
                className="h-4 w-auto object-contain"
              />
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
