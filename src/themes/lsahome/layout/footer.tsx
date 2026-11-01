"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Instagram, Facebook, Twitter, Linkedin, Youtube } from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import type { FooterConfigV1 } from "@/config/types/footer.types";
import { Button } from "@/shared/ui/button";
import { useSubscribe } from "@/features/newsletter/lib/use-subscribe";

type Props = { config: StorefrontConfigV1; footer?: FooterConfigV1 };

const SOCIAL_ICON = {
  facebook: Facebook,
  instagram: Instagram,
  twitter: Twitter,
  linkedin: Linkedin,
  youtube: Youtube,
} as const;

export function Footer({ config, footer }: Props) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const storeName = config?.store?.name ?? "";
  // The store's logo (set in the admin) first, as the header and the other
  // themes' footers use it; the footer's own logo is only a fallback.
  const logoUrl = config?.theme?.assets?.logoUrl || footer?.brand?.logoUrl;

  // Store configs write the copyright as "© {year} …"; fill in the
  // current year so it never goes stale (modave's footer does the same).
  const year = String(new Date().getFullYear());
  const copyright =
    footer?.bottomBar?.leftText?.replace(/\{year\}/g, year) ??
    `© ${year} ${storeName}`;
  // Above the early return: hooks must run in the same order every render.
  const { subscribe, status, message, honeypotRef } = useSubscribe("footer");

  if (!footer) return null;

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await subscribe(email);
    if (ok) {
      setSubmitted(true);
      setEmail("");
    }
  };

  return (
    <footer className="w-full bg-background">
      <div className="mx-auto w-[95%] max-w-[88rem] py-12 md:py-20">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-6 md:gap-6">
          <div className="col-span-2 md:col-span-2">
            {logoUrl ? (
              <div className="relative h-9 w-32">
                <Image
                  src={logoUrl}
                  alt={storeName}
                  fill
                  className="object-contain object-left"
                />
              </div>
            ) : (
              <span className="font-heading text-lg font-semibold text-primary">
                {storeName}
              </span>
            )}

            {footer.brand?.blurb ? (
              <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary">
                {footer.brand.blurb}
              </p>
            ) : null}

            {footer.social?.length ? (
              <div className="mt-5 flex gap-3">
                {footer.social.map((s) => {
                  const Icon = SOCIAL_ICON[s.platform];
                  return (
                    <a
                      key={s.platform}
                      href={s.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={s.platform}
                      className="flex h-9 w-9 items-center justify-center rounded-full bg-muted text-primary/80 transition-colors hover:bg-muted/70 hover:text-primary"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            ) : null}
          </div>

          {footer.columns?.map((col) => (
            <div key={col.title}>
              <h3 className="font-heading text-xs font-semibold uppercase tracking-wide text-primary">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((link, linkIdx) => (
                  <li key={`${link.href}-${linkIdx}`}>
                    <Link
                      href={link.href}
                      className="text-sm text-primary transition-colors hover:text-primary"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {footer.newsletter?.enabled ? (
          <div className="mt-10 border-t border-muted pt-8 md:mt-14 md:pt-10">
            <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
              <div className="max-w-md">
                <h3 className="font-heading text-lg font-medium text-primary md:text-xl">
                  {footer.newsletter.title ?? "Stay in touch"}
                </h3>
                {footer.newsletter.description ? (
                  <p className="mt-1.5 text-sm text-primary">
                    {footer.newsletter.description}
                  </p>
                ) : null}
              </div>

              {submitted ? (
                <p className="text-sm text-primary">Thanks for signing up!</p>
              ) : (
                <div className="w-full max-w-md">
                  <form
                    onSubmit={handleNewsletterSubmit}
                    className="flex w-full gap-2"
                  >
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
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={
                        footer.newsletter.placeholder ?? "Email address"
                      }
                      className="w-full rounded-md border border-muted bg-muted/30 px-4 py-2.5 text-base text-primary placeholder:text-primary/60 focus:border-primary/30 focus:outline-none"
                    />
                    <Button
                      type="submit"
                      variant="lsahome"
                      disabled={status === "loading"}
                      className="shrink-0"
                    >
                      {status === "loading"
                        ? "Subscribing…"
                        : (footer.newsletter.ctaLabel ?? "Subscribe")}
                    </Button>
                  </form>

                  {/* The stub swallowed failures silently — a shopper saw
                      "Thanks for signing up!" whether or not anything was
                      recorded. Errors now surface. */}
                  {status === "error" && message ? (
                    <p className="mt-2 text-sm text-destructive">{message}</p>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        ) : null}

        {footer.contacts?.lines?.length ? (
          <div className="mt-10 border-t border-muted pt-8 md:mt-14 md:pt-10">
            {footer.contacts.title ? (
              <h3 className="mb-5 font-heading text-xs font-semibold uppercase tracking-wide text-primary">
                {footer.contacts.title}
              </h3>
            ) : null}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from(
                { length: Math.ceil(footer.contacts.lines.length / 3) },
                (_, i) => footer.contacts!.lines.slice(i * 3, i * 3 + 3),
              ).map(([city, address, phone], idx) => (
                <div key={idx} className="flex flex-col gap-1">
                  {city ? (
                    <p className="text-sm font-medium text-primary">{city}</p>
                  ) : null}
                  {address ? (
                    <p className="text-sm text-primary">{address}</p>
                  ) : null}
                  {phone ? (
                    <a
                      href={`tel:${phone.replace(/\s/g, "")}`}
                      className="text-sm text-primary transition-colors hover:text-primary"
                    >
                      {phone}
                    </a>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>

      <div className="border-t border-muted">
        <div className="mx-auto flex w-[95%] max-w-[88rem] flex-col items-center justify-between gap-3 py-5 text-xs text-primary sm:flex-row">
          {/* Copyright and the platform credit read as one group, the
              same as modave's CopyrightBar. The credit is not store
              config: it's always shown and always points at us. */}
          <div className="flex flex-col items-center gap-1.5 sm:flex-row sm:gap-3">
            <p>{copyright}</p>
            <div className="flex items-center gap-1.5 text-primary/70">
              <span>Powered by</span>
              <a
                href="https://salescenta.com"
                target="_blank"
                rel="noopener"
                aria-label="Salescenta — visit salescenta.com"
                className="inline-flex items-center rounded-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
              >
                <Image
                  src="/images/logo/salescenta-logo.png"
                  alt="Salescenta"
                  width={90}
                  height={20}
                  className="h-4 w-auto object-contain opacity-80 transition hover:opacity-100"
                />
              </a>
            </div>
          </div>
          {footer.bottomBar?.links?.length ? (
            <div className="flex items-center gap-4">
              {footer.bottomBar.links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="transition-colors hover:text-primary"
                >
                  {link.label}
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </div>
    </footer>
  );
}
