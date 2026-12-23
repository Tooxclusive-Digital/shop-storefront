"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { WhatsAppWidget } from "@/shared/marketing/whats-app-widget";
import { SalesCentaLogo } from "@/shared/ui/salescenta-logo";
import { ContactLine } from "../../../adire/layout/footer/contact-line";
import { realLogo } from "../../../adire/lib/names";
import { payWith } from "../../../adire/lib/payments";
import { isProductPath } from "../../lib/pages";
import { container } from "../../lib/styles";
import { Logo } from "../logo";
import { Newsletter } from "./newsletter";
import { Services } from "./services";

const SOCIAL = {
  facebook: { label: "Facebook", Icon: FaFacebook },
  instagram: { label: "Instagram", Icon: FaInstagram },
  twitter: { label: "X", Icon: FaXTwitter },
  linkedin: { label: "LinkedIn", Icon: FaLinkedin },
  youtube: { label: "YouTube", Icon: FaYoutube },
};

const outside = (href: string) => /^https?:\/\//i.test(href);

function FooterLink({ href, label }: { href: string; label: string }) {
  const className =
    "inline-block py-[3.5px] underline-offset-4 hover:underline touch:py-2";
  return outside(href) ? (
    <a href={href} target="_blank" rel="noopener" className={className}>
      {label}
    </a>
  ) : (
    <Link href={href} className={className}>
      {label}
    </Link>
  );
}

/**
 * Balogun's footer: what the shop does for its shoppers, then a band in
 * its own colour with who it is, its links and how to reach it.
 */
export function SiteFooter({ config }: { config: StorefrontConfigV1 }) {
  // Product pages have the same lines beside the button.
  const onProduct = isProductPath(usePathname());
  const footer = config.footer;
  if (!footer) return null;

  const name = config.store?.name ?? "";
  const columns = (footer.columns ?? []).filter((c) => c.links?.length);
  const contact = (footer.contacts?.lines ?? []).filter((l) => l?.trim());
  const social = (footer.social ?? []).filter(
    (s) => s.href?.trim() && SOCIAL[s.platform],
  );
  const methods = payWith(footer.bottomBar?.payments);
  const legal = footer.bottomBar?.links ?? [];

  return (
    <footer
      className={
        // Clear of the bar at the bottom of a phone's screen.
        onProduct
          ? ""
          : "max-lg:pb-[calc(4rem+env(safe-area-inset-bottom))] max-lg:bg-primary"
      }
    >
      {onProduct ? null : <Services config={config} />}
      <div className="bg-primary text-[15px] text-primary-foreground">
        <div className={`${container} pt-10 pb-7 lg:pt-12 lg:pb-8`}>
          <div className="flex flex-col gap-9 lg:flex-row lg:gap-10">
            <div className="lg:w-[27%] lg:shrink-0">
              <Logo
                url={
                  realLogo(footer.brand?.logoUrl) ??
                  config.theme?.assets?.logoUrl
                }
                name={name}
                plain={config.ui?.account?.headerNav?.logoPlate === false}
              />
              {footer.brand?.blurb ? (
                <p className="mt-3 max-w-[300px]">{footer.brand.blurb}</p>
              ) : null}
              {footer.newsletter?.enabled ? (
                <div className="mt-6">
                  <Newsletter config={footer.newsletter} />
                </div>
              ) : null}
              {social.length ? (
                <ul className="mt-4 -ml-3 flex">
                  {social.map(({ platform, href }) => {
                    const { label, Icon } = SOCIAL[platform];
                    return (
                      <li key={platform}>
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener"
                          aria-label={label}
                          className="grid size-11 place-items-center hover:opacity-80"
                        >
                          <Icon className="size-5" aria-hidden />
                        </a>
                      </li>
                    );
                  })}
                </ul>
              ) : null}
            </div>

            <div className="grid flex-1 grid-cols-2 gap-x-5 gap-y-8 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:gap-x-10">
              {columns.map((column, i) => (
                <div key={`${column.title}-${i}`}>
                  <h2 className="text-[16px] font-bold">{column.title}</h2>
                  <ul className="mt-1.5">
                    {column.links.map((link) => (
                      <li key={`${link.label}:${link.href}`}>
                        <FooterLink {...link} />
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              {contact.length ? (
                <div className="max-lg:col-span-2">
                  <h2 className="text-[16px] font-bold">
                    {footer.contacts?.title || "Contact"}
                  </h2>
                  <ul className="mt-1.5">
                    {contact.map((line) => (
                      <li key={line} className="py-[3.5px]">
                        <ContactLine line={line} />
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </div>
          </div>

          <div className="mt-8 flex flex-col gap-x-7 gap-y-2 text-[14px] lg:mt-9 lg:flex-row lg:flex-wrap lg:items-center">
            <p>
              © {new Date().getFullYear()} {name}
            </p>
            {methods ? <p>Pay with {methods}</p> : null}
            {legal.length ? (
              <ul className="flex flex-wrap gap-x-5">
                {legal.map((l) => (
                  <li key={`${l.label}:${l.href}`}>
                    <Link
                      href={l.href}
                      className="inline-block py-1 underline-offset-4 hover:underline"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="flex items-center gap-1.5 lg:ml-auto">
              Powered by
              <a
                href="https://salescenta.com"
                target="_blank"
                rel="noopener"
                aria-label="SalesCenta, visit salescenta.com"
                className="py-1 hover:opacity-80"
              >
                <SalesCentaLogo plain className="h-3 w-auto" />
              </a>
            </p>
          </div>
        </div>
      </div>
      <WhatsAppWidget
        config={footer.whatsapp}
        storeName={config.store?.name}
        storeLogoUrl={realLogo(config.theme?.assets?.logoUrl) ?? undefined}
      />
    </footer>
  );
}
