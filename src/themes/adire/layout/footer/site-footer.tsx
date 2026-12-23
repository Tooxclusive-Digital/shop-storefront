"use client";

import Link from "next/link";
import {
  FaFacebook,
  FaInstagram,
  FaLinkedin,
  FaXTwitter,
  FaYoutube,
} from "react-icons/fa6";
import type { PaymentMethod } from "@/config/types/footer.types";
import type { StorefrontConfigV1 } from "@/config/types/types";
import { WhatsAppWidget } from "@/shared/marketing/whats-app-widget";
import { SalesCentaLogo } from "@/shared/ui/salescenta-logo";
import { isSaleName, realLogo } from "../../lib/names";
import { container, saleText } from "../../lib/styles";
import { Logo } from "../logo";
import { ContactLine } from "./contact-line";
import { Newsletter } from "./newsletter";

const SOCIAL = {
  facebook: { label: "Facebook", Icon: FaFacebook },
  instagram: { label: "Instagram", Icon: FaInstagram },
  twitter: { label: "X", Icon: FaXTwitter },
  linkedin: { label: "LinkedIn", Icon: FaLinkedin },
  youtube: { label: "YouTube", Icon: FaYoutube },
};

const PAYMENT: Record<PaymentMethod, string> = {
  visa: "Visa",
  mastercard: "Mastercard",
  verve: "Verve",
  amex: "American Express",
  discover: "Discover",
  paypal: "PayPal",
  apple_pay: "Apple Pay",
  google_pay: "Google Pay",
  bank_transfer: "bank transfer",
};

const list = (words: string[]) =>
  words.length > 1
    ? `${words.slice(0, -1).join(", ")} and ${words[words.length - 1]}`
    : words[0];

const outside = (href: string) => /^https?:\/\//i.test(href);

function FooterLink({ href, label }: { href: string; label: string }) {
  const className = `inline-block py-1 underline-offset-4 hover:underline touch:py-2 ${
    isSaleName(label) ? saleText : ""
  }`;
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

/** Adire's footer: who the shop is, its links, and how to reach it. */
export function SiteFooter({ config }: { config: StorefrontConfigV1 }) {
  const footer = config.footer;
  if (!footer) return null;

  const name = config.store?.name ?? "";
  const columns = (footer.columns ?? []).filter((c) => c.links?.length);
  const contact = (footer.contacts?.lines ?? []).filter((l) => l?.trim());
  const social = (footer.social ?? []).filter(
    (s) => s.href?.trim() && SOCIAL[s.platform],
  );
  const payments = footer.bottomBar?.payments;
  const methods = payments?.enabled
    ? (Object.keys(PAYMENT) as PaymentMethod[])
        .filter((m) => payments.methods?.[m])
        .map((m) => PAYMENT[m])
    : [];
  const legal = footer.bottomBar?.links ?? [];

  return (
    <footer className="bg-secondary text-[16px] text-foreground lg:text-[17px]">
      <div className={`${container} pt-11 pb-8 lg:pt-16 lg:pb-10`}>
        <div className="flex flex-col gap-10 lg:flex-row lg:gap-12">
          <div className="lg:w-[34%] lg:shrink-0">
            <Logo
              url={
                realLogo(footer.brand?.logoUrl) ?? config.theme?.assets?.logoUrl
              }
              name={name}
              align="object-left"
              className="h-11 w-36 lg:h-14 lg:w-48"
            />
            {footer.brand?.blurb ? (
              <p className="mt-3 max-w-[340px]">{footer.brand.blurb}</p>
            ) : null}
            {footer.newsletter?.enabled ? (
              <div className="mt-7">
                <Newsletter config={footer.newsletter} />
              </div>
            ) : null}
            {social.length ? (
              <ul className="mt-5 -ml-2.5 flex">
                {social.map(({ platform, href }) => {
                  const { label, Icon } = SOCIAL[platform];
                  return (
                    <li key={platform}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener"
                        aria-label={label}
                        className="grid size-11 place-items-center hover:text-muted-foreground"
                      >
                        <Icon className="size-5" aria-hidden />
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : null}
          </div>

          <div className="grid flex-1 grid-cols-2 gap-x-6 gap-y-9 lg:auto-cols-fr lg:grid-flow-col lg:grid-cols-none lg:gap-x-10">
            {columns.map((column, i) => (
              <div key={`${column.title}-${i}`}>
                <h2 className="font-medium">{column.title}</h2>
                <ul className="mt-2">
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
                <h2 className="font-medium">
                  {footer.contacts?.title || "Contact"}
                </h2>
                <ul className="mt-2">
                  {contact.map((line) => (
                    <li key={line} className="py-1">
                      <ContactLine line={line} />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        </div>

        <div className="mt-10 flex flex-col gap-x-8 gap-y-2 border-t border-foreground/15 pt-5 text-[15px] text-muted-foreground lg:mt-14 lg:flex-row lg:flex-wrap lg:items-center">
          <p>
            © {new Date().getFullYear()} {name}
          </p>
          {methods.length ? <p>Pay with {list(methods)}</p> : null}
          {legal.length ? (
            <ul className="flex flex-wrap gap-x-5">
              {legal.map((l) => (
                <li key={`${l.label}:${l.href}`}>
                  <Link
                    href={l.href}
                    className="underline-offset-4 hover:underline"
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
              className="py-1 hover:text-foreground"
            >
              <SalesCentaLogo plain className="h-3 w-auto" />
            </a>
          </p>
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
