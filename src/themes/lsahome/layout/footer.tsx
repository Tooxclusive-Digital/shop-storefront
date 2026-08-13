"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Instagram, Facebook, Twitter, Linkedin, Youtube } from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";
import type { FooterConfigV1 } from "@/config/types/footer.types";
import { Button } from "@/shared/ui/button";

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

  if (!footer) return null;

  const handleNewsletterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Stubbed — no backend endpoint wired for this pass. Replace with a
    // real subscribe mutation once one exists for the storefront.
    console.info("[lsahome] newsletter signup stub", email);
    setSubmitted(true);
    setEmail("");
  };

  return (
    <footer className="w-full bg-foreground text-background">
      <div className="mx-auto w-[95%] max-w-7xl py-14 md:py-20">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div>
            {footer.brand?.logoUrl ? (
              <div className="relative h-9 w-32">
                <Image
                  src={footer.brand.logoUrl}
                  alt={storeName}
                  fill
                  className="object-contain object-left"
                />
              </div>
            ) : (
              <span className="font-heading text-lg font-semibold">
                {storeName}
              </span>
            )}

            {footer.brand?.blurb ? (
              <p className="mt-4 text-sm text-background/70">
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
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-background/30 text-background/80 hover:border-background hover:text-background"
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
              <h3 className="font-heading text-sm font-semibold uppercase tracking-wide">
                {col.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {col.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-sm text-background/70 hover:text-background"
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
          <div className="mt-14 border-t border-background/20 pt-10">
            <h3 className="font-heading text-lg font-semibold">
              {footer.newsletter.title ?? "Stay in touch"}
            </h3>
            {footer.newsletter.description ? (
              <p className="mt-2 text-sm text-background/70">
                {footer.newsletter.description}
              </p>
            ) : null}

            {submitted ? (
              <p className="mt-4 text-sm text-background/90">
                Thanks for signing up!
              </p>
            ) : (
              <form
                onSubmit={handleNewsletterSubmit}
                className="mt-4 flex max-w-md gap-2"
              >
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={footer.newsletter.placeholder ?? "Email address"}
                  className="w-full rounded-md border border-background/30 bg-transparent px-4 py-2 text-sm text-background placeholder:text-background/50 focus:outline-none"
                />
                <Button type="submit" variant="lsahomeInverted" className="shrink-0">
                  {footer.newsletter.ctaLabel ?? "Subscribe"}
                </Button>
              </form>
            )}
          </div>
        ) : null}

        {footer.contacts?.lines?.length ? (
          <div className="mt-14 border-t border-background/20 pt-10">
            {footer.contacts.title ? (
              <h3 className="font-heading text-sm font-semibold uppercase tracking-wide">
                {footer.contacts.title}
              </h3>
            ) : null}
            <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
              {footer.contacts.lines.map((line, idx) => (
                <p key={idx} className="text-sm text-background/70">
                  {line}
                </p>
              ))}
            </div>
          </div>
        ) : null}

        <div className="mt-14 flex flex-col md:flex-row items-center justify-between gap-4 border-t border-background/20 pt-8 text-xs text-background/60">
          <p>{footer.bottomBar?.leftText ?? `© ${storeName}`}</p>
        </div>
      </div>
    </footer>
  );
}
