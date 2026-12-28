"use client";

import { useEffect, useState, type ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { HeroHeadingSize } from "@/config/types/pages/Hero/hero.types";
import type { HeroSlide } from "@/themes/booking/photos";
import { BUTTON_PAGE, WRAP } from "../../ui";

const HEADING_SIZE: Record<HeroHeadingSize, string> = {
  sm: "text-[40px] md:text-[56px]",
  md: "text-[44px] md:text-[64px]",
  lg: "text-[48px] md:text-[76px]",
  xl: "text-[52px] md:text-[clamp(64px,7vw,92px)]",
};

/** Suku's hero photos and words; several photos take turns. */
export function HeroSlides({
  slides,
  size = "xl",
  autoplay,
  intervalMs = 7000,
  hasBar,
  children,
}: {
  slides: HeroSlide[];
  size?: HeroHeadingSize;
  autoplay: boolean;
  intervalMs?: number;
  hasBar: boolean;
  /** The booking bar. */
  children?: ReactNode;
}) {
  const [index, setIndex] = useState(0);
  const several = slides.length > 1;

  // Someone who picks a photo, or asks for less motion, keeps it.
  const [stopped, setStopped] = useState(false);
  useEffect(() => {
    if (!several || !autoplay || stopped) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setInterval(
      () => setIndex((i) => (i + 1) % slides.length),
      Math.max(3000, intervalMs),
    );
    return () => clearInterval(t);
  }, [several, autoplay, stopped, intervalMs, slides.length]);

  const slide = slides[index] ?? slides[0];
  if (!slide) return null;
  const { content } = slide;
  const hasPhoto = !!slide.image;
  const cta =
    content.cta?.label && !(hasBar && content.cta.href === "/services")
      ? content.cta
      : null;

  return (
    <section className="relative -mt-16 overflow-hidden bg-primary text-primary-foreground md:-mt-21">
      {hasPhoto ? (
        <div className="absolute inset-x-0 top-0 h-[470px] mask-[linear-gradient(to_bottom,#000_72%,transparent)] md:right-0 md:left-auto md:h-full md:w-[62%] md:max-w-[1100px] md:mask-[linear-gradient(to_right,transparent,#000_26%)]">
          {slides.map((s, i) =>
            s.image ? (
              <Image
                key={`${s.image.src}:${i}`}
                src={s.image.src}
                alt={i === index ? (s.image.alt ?? "") : ""}
                fill
                priority={i === 0}
                sizes="(min-width: 768px) 62vw, 100vw"
                className={`object-cover object-[50%_20%] transition-opacity duration-700 ${
                  i === index ? "opacity-100" : "opacity-0"
                } ${s.image.mobileSrc ? "max-md:hidden" : ""}`}
              />
            ) : null,
          )}
          {slides.map((s, i) =>
            s.image?.mobileSrc ? (
              <Image
                key={`${s.image.mobileSrc}:${i}`}
                src={s.image.mobileSrc}
                alt={i === index ? (s.image.alt ?? "") : ""}
                fill
                priority={i === 0}
                sizes="100vw"
                className={`object-cover object-[50%_20%] transition-opacity duration-700 md:hidden ${
                  i === index ? "opacity-100" : "opacity-0"
                }`}
              />
            ) : null,
          )}
          {/* The header's words sit on the photo's top edge. */}
          <div className="absolute inset-x-0 top-0 h-36 bg-linear-to-b from-primary/85 to-transparent" />
        </div>
      ) : null}

      <div className={`${WRAP} relative pb-10`}>
        <div
          className={`max-w-[610px] pb-9 md:pt-49 md:pb-24 ${
            hasPhoto ? "pt-[394px]" : "pt-28"
          }`}
        >
          {content.eyebrow ? (
            <p className="mb-4 text-[17px] font-medium">{content.eyebrow}</p>
          ) : null}
          {content.heading ? (
            <h1
              className={`${HEADING_SIZE[size] ?? HEADING_SIZE.xl} font-heading leading-[0.98] font-normal tracking-[-0.01em] text-balance`}
            >
              {content.heading}
            </h1>
          ) : null}
          {content.description ? (
            <p className="mt-7 max-w-[440px] text-[18px] leading-normal md:text-[20px]">
              {content.description}
            </p>
          ) : null}
          {cta ? (
            <Link href={cta.href} className={`${BUTTON_PAGE} mt-8`}>
              {cta.label}
            </Link>
          ) : null}
          {several ? (
            <div className="mt-8 flex gap-1">
              {slides.map((_, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Photo ${i + 1} of ${slides.length}`}
                  aria-current={i === index}
                  onClick={() => {
                    setStopped(true);
                    setIndex(i);
                  }}
                  className="grid h-11 w-11 cursor-pointer place-items-center"
                >
                  <span
                    className={`block h-0.5 w-9 bg-current ${i === index ? "" : "opacity-40"}`}
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>
        {children}
      </div>
    </section>
  );
}
