"use client";

import Link from "next/link";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { SocialIcon } from "@/themes/modave/layout/Footer/social-icons";
import { withoutEmptyShop } from "./shop-links";
import { SalesCentaLogo } from "@/shared/ui/salescenta-logo";

type Props = {
  config: StorefrontConfigV1;
  footer: StorefrontConfigV1["footer"];
};

// Suku's footer: a band in the shop's own colour, the store name large in
// the heading face, then the merchant's link columns and contact lines. Same footer data as every theme. Its own bottom bar,
// because modave's CopyrightBar carries payment logos a booking site has
// no use for.
export function Footer({ config, footer }: Props) {
  if (!footer) return null;

  const year = new Date().getFullYear();
  // An icon with nowhere to go is left out, not linked to nothing.
  const social = (footer.social ?? []).filter((s) => s.href?.trim());
  const columns = (footer.columns ?? [])
    .map((col) => ({ ...col, links: withoutEmptyShop(col.links, config) }))
    .filter((col) => col.links.length > 0);

  return (
    <footer className="bg-primary text-primary-foreground">
      <div className="mx-auto flex max-w-[1280px] flex-col gap-12 px-5 pt-14 pb-8 md:px-10">
        <div className="grid gap-10 md:grid-cols-[2fr_repeat(3,minmax(0,1fr))]">
          <div className="space-y-4">
            {/* The name, not the logo: a logo made for a light page can
                vanish on this dark band. */}
            <Link
              href="/"
              className="inline-block font-heading text-[40px] leading-none md:text-[44px]"
            >
              {config.store.name}
            </Link>
            {footer.brand?.blurb && (
              <p className="max-w-sm text-[15px] leading-relaxed opacity-90">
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
                    className="opacity-90 transition hover:opacity-100"
                  >
                    <SocialIcon platform={s.platform} />
                  </Link>
                ))}
              </div>
            )}
          </div>

          {columns.map((col) => (
            <div key={col.title} className="space-y-3">
              <h2 className="text-[15px] font-semibold">{col.title}</h2>
              <ul className="space-y-2 text-[15px]">
                {col.links.map((link) => (
                  <li key={`${link.href}:${link.label}`}>
                    <Link
                      href={link.href}
                      className="underline-offset-4 hover:underline"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}

          {footer.contacts?.lines?.length ? (
            <div className="space-y-3">
              <h2 className="text-[15px] font-semibold">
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

        <div className="flex flex-col items-center justify-between gap-3 border-t border-primary-foreground/25 pt-6 text-sm opacity-90 sm:flex-row">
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
              <SalesCentaLogo plain className="h-3 w-auto" />
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
