"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ChevronDown,
  Facebook,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
} from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import type { FooterConfigV1 } from "@/config/types/footer.types";
import { useSubscribe } from "@/features/newsletter/lib/use-subscribe";
import { SalesCentaLogo } from "@/shared/ui/salescenta-logo";
import { bedVars } from "../home/bed/styles";

type Props = { config: StorefrontConfigV1; footer?: FooterConfigV1 };
type Column = NonNullable<FooterConfigV1["columns"]>[number];

const SOCIAL = {
  facebook: { Icon: Facebook, name: "Facebook" },
  instagram: { Icon: Instagram, name: "Instagram" },
  twitter: { Icon: Twitter, name: "Twitter" },
  linkedin: { Icon: Linkedin, name: "LinkedIn" },
  youtube: { Icon: Youtube, name: "YouTube" },
} as const;

const heading = "font-heading text-[25px] leading-[1.1] font-semibold";
const focusRing =
  "rounded-xs outline-none focus-visible:ring-2 focus-visible:ring-(--tape)";
const link = `${focusRing} underline-offset-4 hover:underline`;

export function Footer({ config, footer }: Props) {
  if (!footer) return null;

  const storeName = config.store?.name ?? "";
  // The store's logo (set in the admin) first, as the header and the other
  // themes' footers use it; the footer's own logo is only a fallback.
  const logoUrl = config.theme?.assets?.logoUrl || footer.brand?.logoUrl;
  // Store configs write the copyright as "© {year} …"; fill in the
  // current year so it never goes stale.
  const year = String(new Date().getFullYear());
  const copyright =
    footer.bottomBar?.leftText?.replace(/\{year\}/g, year) ??
    `© ${year} ${storeName}`;
  const columns = footer.columns ?? [];
  const social = (footer.social ?? []).filter(
    (s) => s.href && SOCIAL[s.platform],
  );

  return (
    <footer
      style={bedVars}
      className="relative isolate overflow-hidden bg-primary px-(--pad) pt-[clamp(48px,5vw,80px)] pb-[clamp(24px,2.4vw,40px)] text-(--sand)"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 -z-10 bg-[url(/images/lsahome/contour-lines.svg)] bg-cover bg-center opacity-13"
      />

      <div className="grid gap-x-[clamp(20px,2.6vw,44px)] gap-y-10 max-lg:grid-cols-1 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,2.75fr)_minmax(0,1.65fr)]">
        <div>
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={storeName}
              width={360}
              height={230}
              // Whatever colour the logo is, it reads white on the green.
              className="h-auto max-h-28 w-[clamp(120px,12vw,180px)] object-contain object-left brightness-0 invert"
            />
          ) : (
            <span className={heading}>{storeName}</span>
          )}
          {footer.brand?.blurb ? (
            <p className="mt-6 max-w-82 leading-[1.6] text-(--sand)/80">
              {footer.brand.blurb}
            </p>
          ) : null}
          {social.length ? (
            <ul className="mt-6 flex flex-wrap gap-3">
              {social.map(({ platform, href }) => {
                const { Icon, name } = SOCIAL[platform];
                return (
                  <li key={platform}>
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${storeName} on ${name}`}
                      className="flex size-11 items-center justify-center rounded-full border border-(--sand)/35 transition-colors outline-none hover:border-(--sand) hover:bg-(--sand) hover:text-primary focus-visible:ring-2 focus-visible:ring-(--tape)"
                    >
                      <Icon aria-hidden className="size-5" strokeWidth={1.6} />
                    </a>
                  </li>
                );
              })}
            </ul>
          ) : null}
        </div>

        <FooterLinks columns={columns} />

        {footer.newsletter?.enabled ? (
          <Newsletter newsletter={footer.newsletter} />
        ) : null}
      </div>

      <Contacts contacts={footer.contacts} />

      <div className="mt-9 flex flex-col gap-x-6 gap-y-3 border-t border-(--sand)/20 pt-5 text-sm text-(--sand)/80 md:flex-row md:flex-wrap md:items-center md:justify-between">
        {/* The platform credit is not store config: it's always shown and
            always points at us. */}
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
          <p>{copyright}</p>
          <p className="flex items-center gap-1.5">
            Powered by
            <a
              href="https://salescenta.com"
              target="_blank"
              rel="noopener"
              aria-label="SalesCenta — visit salescenta.com"
              className={`inline-flex items-center ${focusRing}`}
            >
              <SalesCentaLogo plain className="h-3.5 w-auto" />
            </a>
          </p>
        </div>
        {footer.bottomBar?.links?.length ? (
          <div className="flex flex-wrap gap-x-5">
            {footer.bottomBar.links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`inline-flex min-h-9 items-center ${link}`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        ) : null}
      </div>
    </footer>
  );
}

/** Lists side by side from tablets up; lists that open on phones. */
function FooterLinks({ columns }: { columns: Column[] }) {
  // Three across. Any more sit under the third, so nothing gets squeezed.
  const across = columns.slice(0, 2).map((c) => [c]);
  if (columns.length > 2) across.push(columns.slice(2));

  return (
    <nav aria-label="Footer">
      <div className="flex flex-wrap justify-between gap-6 max-md:hidden">
        {across.map((group) => (
          <div key={group[0].title} className="space-y-6">
            {group.map((column) => (
              <div key={column.title}>
                <h3 className={`${heading} text-(--tape)`}>{column.title}</h3>
                <ul className="mt-2.5">
                  {column.links.map((l, i) => (
                    <li key={`${l.href}-${i}`}>
                      <Link
                        href={l.href}
                        className={`inline-flex min-h-9 items-center text-[15px] ${link}`}
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ))}
      </div>

      <div className="border-b border-(--sand)/20 md:hidden">
        {columns.map((column) => (
          <details
            key={column.title}
            className="group border-t border-(--sand)/20"
          >
            <summary
              className={`flex min-h-14.5 cursor-pointer list-none items-center justify-between [&::-webkit-details-marker]:hidden ${focusRing}`}
            >
              <span className={heading}>{column.title}</span>
              <ChevronDown
                aria-hidden
                className="size-5 transition-transform group-open:rotate-180 motion-reduce:transition-none"
              />
            </summary>
            <ul className="pb-3">
              {column.links.map((l, i) => (
                <li key={`${l.href}-${i}`}>
                  <Link
                    href={l.href}
                    className={`flex min-h-11 items-center ${link}`}
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
    </nav>
  );
}

function Newsletter({
  newsletter,
}: {
  newsletter: NonNullable<FooterConfigV1["newsletter"]>;
}) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { subscribe, status, message, honeypotRef } = useSubscribe("footer");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await subscribe(email)) {
      setSubmitted(true);
      setEmail("");
    }
  };

  return (
    <div className="max-w-120">
      <h3 className={heading}>{newsletter.title ?? "Stay in touch"}</h3>
      {newsletter.description ? (
        <p className="mt-2 text-[15px] leading-[1.6] text-(--sand)/80">
          {newsletter.description}
        </p>
      ) : null}
      {submitted ? (
        <p role="status" className="mt-4 font-semibold">
          Thanks for signing up!
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-4 flex gap-2.5">
          {/* Honeypot: hidden from people, filled by bots. */}
          <input
            ref={honeypotRef}
            type="text"
            name="website"
            tabIndex={-1}
            autoComplete="off"
            aria-hidden
            className="hidden"
          />
          <input
            type="email"
            required
            aria-label={newsletter.placeholder ?? "Email address"}
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={newsletter.placeholder ?? "Email address"}
            className="h-12.5 min-w-0 flex-1 rounded-xs border border-(--sand)/45 bg-(--sand)/6 px-3 text-base outline-none placeholder:text-(--sand)/65 focus:border-(--sand)"
          />
          <button
            type="submit"
            disabled={status === "loading"}
            className="h-12.5 shrink-0 cursor-pointer rounded-xs bg-(--sand) px-4 font-semibold sm:max-lg:px-5 xl:px-5 text-primary transition-colors outline-none hover:bg-(--tape) focus-visible:ring-2 focus-visible:ring-(--tape) disabled:cursor-not-allowed disabled:opacity-60"
          >
            {status === "loading"
              ? "Subscribing…"
              : (newsletter.ctaLabel ?? "Subscribe")}
          </button>
        </form>
      )}
      {status === "error" && message ? (
        <p role="alert" className="mt-2 text-sm font-semibold text-(--tape)">
          {message}
        </p>
      ) : null}
    </div>
  );
}

/** Written in the admin as lines of three: city, address, phone. */
function Contacts({ contacts }: { contacts: FooterConfigV1["contacts"] }) {
  const lines = contacts?.lines ?? [];
  if (!lines.length) return null;

  const places = Array.from({ length: Math.ceil(lines.length / 3) }, (_, i) =>
    lines.slice(i * 3, i * 3 + 3),
  );
  return (
    <div className="mt-10 border-t border-(--sand)/20 pt-8">
      {contacts?.title ? <h3 className={heading}>{contacts.title}</h3> : null}
      <div className="mt-4 grid gap-6 text-[15px] sm:grid-cols-2 lg:grid-cols-3">
        {places.map(([city, address, phone], i) => (
          <div key={i} className="flex flex-col gap-1">
            <p className="font-semibold">{city}</p>
            {address ? <p className="text-(--sand)/80">{address}</p> : null}
            {phone ? (
              <a
                href={`tel:${phone.replace(/[^\d+]/g, "")}`}
                className={`self-start ${link}`}
              >
                {phone}
              </a>
            ) : null}
          </div>
        ))}
      </div>
    </div>
  );
}
