"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/shared/ui/button";
import { useSubscribe } from "@/features/newsletter/lib/use-subscribe";
import type { LsahomeAboutSectionV1 } from "@/config/types/pages/About/lsahome-about.types";

type NewsletterSection = Extract<LsahomeAboutSectionV1, { type: "newsletter" }>;

/** A photo beside the newsletter sign-up, as on the Shopify About page. */
export function AboutNewsletter({ section }: { section: NewsletterSection }) {
  const [email, setEmail] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const { subscribe, status, message, honeypotRef } = useSubscribe("about");

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (await subscribe(email)) {
      setSubmitted(true);
      setEmail("");
    }
  };

  return (
    <section className="mx-auto w-[95%] max-w-[88rem] py-14 md:py-20">
      <div className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
        <div className="relative aspect-[4/5] w-full max-w-md overflow-hidden rounded-sm">
          <Image
            src={section.image.src}
            alt={section.image.alt ?? ""}
            fill
            sizes="(min-width: 768px) 28rem, 95vw"
            className="object-cover"
          />
        </div>

        <div className="max-w-xl">
          <h2 className="font-heading text-3xl font-semibold text-primary md:text-4xl">
            {section.title}
          </h2>

          {submitted ? (
            <p className="mt-8 text-base text-primary">
              Thanks for signing up!
            </p>
          ) : (
            <form onSubmit={onSubmit} className="mt-8 flex w-full gap-2">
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
                placeholder={section.placeholder ?? "Your e-mail"}
                aria-label="Email address"
                className="w-full rounded-md border border-muted bg-muted/30 px-4 py-3 text-base text-primary placeholder:text-primary/60 focus:border-primary/30 focus:outline-none"
              />
              <Button
                type="submit"
                variant="lsahome"
                disabled={status === "loading"}
                className="shrink-0 !px-6"
              >
                {status === "loading"
                  ? "Subscribing…"
                  : (section.buttonLabel ?? "Subscribe")}
              </Button>
            </form>
          )}

          {status === "error" && message ? (
            <p className="mt-2 text-sm text-destructive">{message}</p>
          ) : null}

          <p className="mt-4 text-sm text-foreground/70">
            By clicking the button you agree to the{" "}
            <Link
              href={section.privacyHref ?? "/policies/privacy-policy"}
              className="underline underline-offset-2 hover:text-primary"
            >
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      </div>
    </section>
  );
}
