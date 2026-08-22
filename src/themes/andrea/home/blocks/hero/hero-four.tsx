"use client";

import Image from "next/image";
import Link from "next/link";
import { HeroFourConfigV1 } from "@/config/types/pages/Hero/hero.types";
import { Button } from "@/shared/ui/button";
import { TextReveal } from "@/shared/animations/text-reveal";
import { RevealGroup, RevealItem } from "@/shared/animations/scroll-reveal";

// ─── Content alignment map ────────────────────────────────────────────────────

// Mobile always sinks content toward the bottom regardless of the
// configured alignment — a portrait mobile crop puts the subject's face
// near the top, so centered/top-aligned text sits directly over it on a
// tall, narrow viewport. Desktop (md+) keeps the configured alignment,
// since a wide landscape crop doesn't have the same problem.
const CONTENT_ALIGN_MAP = {
  top: "justify-end pb-16 md:justify-start md:pt-16 md:pb-0",
  center: "justify-end pb-16 md:justify-center md:pb-0",
  bottom: "justify-end pb-16",
};

const CONTENT_POSITION_MAP = {
  left: "items-start text-left",
  right: "items-end text-right",
};

// Overlay tints toward whichever side the text sits on, so the photo
// itself stays fully visible everywhere else — matches the reference
// design's highlighted text blocks rather than a flat scrim.
const OVERLAY_POSITION_MAP = {
  left: "bg-gradient-to-r from-black/55 via-black/20 to-transparent",
  right: "bg-gradient-to-l from-black/55 via-black/20 to-transparent",
};

// ─── Rotating Badge ───────────────────────────────────────────────────────────

function RotatingBadge({ text, subtext }: { text: string; subtext?: string }) {
  const repeated = `${text} ${text} `;

  return (
    <div className="absolute bottom-8 left-8 z-20 w-24 h-24 flex items-center justify-center">
      <svg
        viewBox="0 0 100 100"
        className="absolute inset-0 w-full h-full"
        style={{ animation: "spin-slow 12s linear infinite" }}
      >
        <defs>
          <path
            id="badge-circle"
            d="M 50,50 m -37,0 a 37,37 0 1,1 74,0 a 37,37 0 1,1 -74,0"
          />
        </defs>
        <text className="text-[11px] fill-white tracking-[0.2em] uppercase font-medium">
          <textPath href="#badge-circle" startOffset="0%">
            {repeated}
          </textPath>
        </text>
      </svg>

      {subtext && (
        <span className="relative z-10 text-[10px] font-semibold tracking-widest uppercase text-white text-center leading-tight">
          {subtext}
        </span>
      )}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export function HeroFour({ config }: { config: HeroFourConfigV1 }) {
  const heightClass = config.layout?.heightClass ?? "min-h-[85svh]";
  const contentPosition = config.layout?.contentPosition ?? "right";
  const contentAlign =
    CONTENT_ALIGN_MAP[config.layout?.contentAlign ?? "center"];
  const overlayClassName =
    config.layout?.overlayClassName ?? OVERLAY_POSITION_MAP[contentPosition];

  return (
    <>
      <section className={`relative w-full overflow-hidden ${heightClass}`}>
        {/* Background photo — full bleed. Separate desktop/mobile crops:
            a wide editorial shot often loses its subject when squeezed
            into a phone's tall aspect ratio, so mobileSrc (when set)
            swaps in a crop made for that shape instead of just scaling
            the same image down. Falls back to the same desktop photo
            until the merchant uploads one specifically for mobile. */}
        <Image
          src={config.image.src}
          alt={config.image.alt ?? "Hero image"}
          fill
          priority
          className="hidden object-cover object-center md:block"
          sizes="100vw"
        />
        <Image
          src={config.image.mobileSrc || config.image.src}
          alt={config.image.mobileAlt ?? config.image.alt ?? "Hero image"}
          fill
          priority
          className="block object-cover object-center md:hidden"
          sizes="100vw"
        />

        {/* Tint for text legibility */}
        <div className={`absolute inset-0 ${overlayClassName}`} />

        {/* Accent image — overlapping portrait inset */}
        {config.image.accent && (
          <div className="absolute bottom-8 right-8 w-32 md:w-40 aspect-[3/4] shadow-2xl border-4 border-background overflow-hidden z-10">
            <Image
              src={config.image.accent.src}
              alt={config.image.accent.alt ?? "Detail image"}
              fill
              className="object-cover object-center"
              sizes="160px"
            />
          </div>
        )}

        {/* Rotating badge */}
        {config.badge && (
          <RotatingBadge
            text={config.badge.text}
            subtext={config.badge.subtext}
          />
        )}

        {/* Content — overlaid directly on the photo. absolute inset-0
            rather than h-full: the section only sets min-height (no
            height), so a percentage height on this child resolves
            against nothing and collapses to its content size — which
            left justify-end/justify-start with no extra room to push
            against, silently no-opping the alignment on every
            breakpoint. */}
        <div
          className={`
            absolute inset-0 z-10 flex flex-col ${contentAlign} ${CONTENT_POSITION_MAP[contentPosition]}
            px-8 md:px-12 lg:px-16 py-16
          `}
        >
          {/* trigger="mount", not the default in-view: this is above the
              fold, and a scroll trigger that is already satisfied on
              first paint never fires again. */}
          <RevealGroup className="max-w-lg" trigger="mount" stagger={0.09}>
            {/* Eyebrow */}
            {config.content.eyebrow && (
              <RevealItem>
                <p className="text-[0.65rem] md:text-[0.72rem] tracking-[0.2em] uppercase text-white/80 mb-4 [text-shadow:0_1px_12px_rgb(0_0_0_/_0.55)]">
                  {config.content.eyebrow}
                </p>
              </RevealItem>
            )}

            {/* Heading — masked line reveal rather than a fade. The
                headline is the one place the extra craft reads, and it
                is the reason TextReveal exists. */}
            <TextReveal
              as="h1"
              trigger="mount"
              delay={0.12}
              stagger={0.05}
              className="font-heading text-3xl md:text-5xl lg:text-6xl font-normal leading-[1.1] tracking-tight text-white [text-shadow:0_1px_12px_rgb(0_0_0_/_0.55)]"
            >
              {config.content.heading}
            </TextReveal>

            {/* Description */}
            {config.content.description && (
              <RevealItem>
                <p className="mt-6 text-base md:text-xl text-white/90 leading-relaxed [text-shadow:0_1px_12px_rgb(0_0_0_/_0.55)]">
                  {config.content.description}
                </p>
              </RevealItem>
            )}

            {/* CTA */}
            {config.content.cta && (
              <RevealItem>
                <div
                  className={`flex flex-wrap items-center gap-3 mt-8 ${
                    contentPosition === "right" ? "justify-end" : ""
                  }`}
                >
                  <Link href={config.content.cta.href}>
                    <Button
                      variant="pill"
                      className="h-12 px-7 md:h-14 md:px-8"
                    >
                      {config.content.cta.label}
                    </Button>
                  </Link>
                </div>
              </RevealItem>
            )}

            {/* Tagline */}
            {config.content.tagline && (
              <RevealItem>
                <p className="mt-6 text-[0.63rem] md:text-[0.7rem] tracking-[0.15em] uppercase text-white/70 [text-shadow:0_1px_12px_rgb(0_0_0_/_0.55)]">
                  {config.content.tagline}
                </p>
              </RevealItem>
            )}
          </RevealGroup>
        </div>
      </section>

      {/* Bottom strip */}
      {config.bottomStrip?.enabled !== false && config.bottomStrip?.text && (
        <div
          className={`
            w-full text-center py-2.5 px-4
            text-[0.7rem] tracking-[0.15em] uppercase
            ${config.bottomStrip.className ?? "bg-primary text-primary-foreground"}
          `}
        >
          {config.bottomStrip.text}
        </div>
      )}
    </>
  );
}
