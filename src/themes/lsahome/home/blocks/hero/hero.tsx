"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { HeroConfigV1 } from "@/config/types/pages/Hero/hero.types";
import { Stagger, StaggerItem } from "@/shared/animations/stagger";
import { Button } from "@/shared/ui/button";

/**
 * lsahome owns its hero end-to-end — no delegation to another theme's
 * dispatcher or variants, even for the "V5" shape this theme is the only
 * consumer of today.
 */
export function Hero({ hero }: { hero?: HeroConfigV1 }) {
  const isV5 = !!hero && hero.enabled !== false && hero.variant === "V5";
  const slides = isV5 && hero.images?.length ? hero.images : undefined;
  const [activeSlide, setActiveSlide] = useState(0);

  const autoplayEnabled = (isV5 && hero.autoplay?.enabled) ?? true;
  const intervalMs = (isV5 && hero.autoplay?.intervalMs) || 6000;

  useEffect(() => {
    if (!slides || slides.length < 2 || !autoplayEnabled) return;
    const timer = setInterval(() => {
      setActiveSlide((i) => (i + 1) % slides.length);
    }, intervalMs);
    return () => clearInterval(timer);
  }, [slides, autoplayEnabled, intervalMs]);

  if (!isV5) return null;

  const heightClass = hero.layout?.heightClass ?? "h-[600px] md:h-[850px]";
  const overlayClass =
    hero.overlay?.className ??
    "bg-linear-to-b from-black/30 via-black/15 to-black/40";
  const align = hero.layout?.align ?? "left";
  const showDots = hero.layout?.showDots ?? (slides?.length ?? 0) > 1;

  const contentAlignClass =
    align === "center" ? "items-center text-center" : "items-start text-left";
  const containerAlignClass =
    align === "center" ? "justify-center" : "justify-start";

  const activeContent = {
    ...hero.content,
    ...(slides ? slides[activeSlide]?.content : undefined),
  };

  return (
    <section className="w-full">
      <div className={`relative w-full ${heightClass} overflow-hidden`}>
        {slides ? (
          slides.map((slide, idx) => (
            <div
              key={slide.src}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                idx === activeSlide ? "opacity-100" : "opacity-0"
              }`}
            >
              <Image
                src={slide.src}
                alt={slide.alt ?? "Hero background"}
                fill
                priority={idx === 0}
                sizes="100vw"
                className="object-cover object-center"
              />
            </div>
          ))
        ) : (
          <Image
            src={hero.image.src}
            alt={hero.image.alt ?? "Hero background"}
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        )}

        <div className={`pointer-events-none absolute inset-0 ${overlayClass}`} />
        {/* Extra scrim on the text side — keeps white content legible
            independent of how bright the underlying photo is there. */}
        <div
          className={`pointer-events-none absolute inset-0 bg-linear-to-r ${
            align === "center"
              ? "from-black/30 via-black/10 to-black/30"
              : "from-black/45 via-black/10 to-transparent"
          }`}
        />

        {slides && showDots ? (
          <div className="absolute bottom-6 left-1/2 z-20 flex -translate-x-1/2 gap-2">
            {slides.map((slide, idx) => (
              <button
                key={slide.src}
                type="button"
                aria-label={`Go to slide ${idx + 1}`}
                onClick={() => setActiveSlide(idx)}
                className={`h-2 rounded-full transition-all ${
                  idx === activeSlide ? "w-6 bg-white" : "w-2 bg-white/50"
                }`}
              />
            ))}
          </div>
        ) : null}

        <div
          className={`relative z-10 h-full px-6 md:px-10 flex ${containerAlignClass}`}
        >
          <Stagger
            key={activeSlide}
            className={`w-full max-w-2xl flex flex-col justify-center ${contentAlignClass}`}
            delayChildren={0.05}
            staggerChildren={0.08}
          >
            {activeContent.eyebrow ? (
              <StaggerItem>
                <p className="text-xs md:text-sm font-semibold tracking-widest text-white/90 uppercase mb-5">
                  {activeContent.eyebrow}
                </p>
              </StaggerItem>
            ) : null}

            <StaggerItem y={14}>
              <h1 className="font-heading text-4xl md:text-6xl font-semibold text-white">
                {activeContent.heading}
              </h1>
            </StaggerItem>

            {activeContent.description ? (
              <StaggerItem y={12}>
                <p className="mt-5 text-base md:text-lg text-white/90">
                  {activeContent.description}
                </p>
              </StaggerItem>
            ) : null}

            {activeContent.cta ? (
              <StaggerItem y={10}>
                <div className="mt-8">
                  <Link href={activeContent.cta.href}>
                    <Button>{activeContent.cta.label}</Button>
                  </Link>
                </div>
              </StaggerItem>
            ) : null}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
