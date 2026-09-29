"use client";

import Image from "next/image";
import { RotateCw, SearchX, Wrench } from "lucide-react";
import type { StorefrontConfigV1 } from "@/config/types/types";

type SystemKind = "store-not-found" | "maintenance";

type Props = {
  config: StorefrontConfigV1;
  kinds?: SystemKind[]; // optional filter
};

// These pages render from a local placeholder config — the store's own
// name, logo and palette are exactly what's missing — so they're styled as
// Salescenta pages, in its blue, rather than in a borrowed store theme.
const BRAND = {
  tint: "bg-[#0050a3]/10 text-[#0050a3]",
  eyebrow: "text-[#0050a3]",
  primary:
    "bg-[#0050a3] text-white hover:bg-[#003369] focus-visible:ring-[#0050a3]/40",
};

const COPY: Record<
  SystemKind,
  { eyebrow: string; title: string; description: string }
> = {
  "store-not-found": {
    eyebrow: "Error 404",
    title: "This store doesn’t exist",
    description:
      "We couldn’t find a store at this address. Check the link, or open a store of your own on Salescenta.",
  },
  maintenance: {
    eyebrow: "Temporarily unavailable",
    title: "We’ll be back soon",
    description:
      "We’re putting the finishing touches to our new store. Please check back shortly.",
  },
};

const buttonBase =
  "inline-flex h-11 items-center justify-center gap-2 rounded-md px-6 text-sm font-semibold transition focus:outline-none focus-visible:ring-2";

export function SystemPageClient({ config, kinds }: Props) {
  const sys = config.ui?.systemPage;

  if (sys?.kind !== "store-not-found" && sys?.kind !== "maintenance") {
    return null;
  }

  // If caller provided allowed kinds, enforce it
  if (kinds && !kinds.includes(sys.kind)) return null;

  const copy = COPY[sys.kind];
  const isMaintenance = sys.kind === "maintenance";
  const Icon = isMaintenance ? Wrench : SearchX;

  return (
    <div className="flex min-h-screen flex-col items-center justify-between bg-background px-6 py-10">
      {/* Spacer so the message sits in the optical centre, with the
          credit pinned to the bottom. */}
      <div aria-hidden />

      <div className="flex max-w-md flex-col items-center text-center">
        <span
          className={`flex size-14 items-center justify-center rounded-2xl ${BRAND.tint}`}
        >
          <Icon className="size-7" aria-hidden />
        </span>

        <p
          className={`mt-6 text-xs font-semibold uppercase tracking-[0.18em] ${BRAND.eyebrow}`}
        >
          {copy.eyebrow}
        </p>

        <h1 className="mt-3 text-balance text-3xl font-semibold tracking-tight text-foreground md:text-4xl">
          {sys.title ?? copy.title}
        </h1>

        <p className="mt-3 text-pretty text-base leading-relaxed text-muted-foreground">
          {sys.description ?? copy.description}
        </p>

        <div className="mt-8 flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
          {isMaintenance ? (
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={`${buttonBase} ${BRAND.primary}`}
            >
              <RotateCw className="size-4" aria-hidden />
              Try again
            </button>
          ) : (
            <>
              <a
                href="https://app.salescenta.com/signup"
                className={`${buttonBase} ${BRAND.primary}`}
              >
                Start your own store
              </a>
              <a
                href="https://salescenta.com"
                className={`${buttonBase} border border-border text-foreground hover:bg-muted focus-visible:ring-border`}
              >
                Visit salescenta.com
              </a>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <span>Powered by</span>
        <a
          href="https://salescenta.com"
          target="_blank"
          rel="noopener"
          aria-label="Salescenta — visit salescenta.com"
          className="inline-flex items-center rounded focus:outline-none focus-visible:ring-2 focus-visible:ring-ring"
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
  );
}
