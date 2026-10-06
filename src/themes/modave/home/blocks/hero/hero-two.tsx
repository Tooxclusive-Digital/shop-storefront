"use client";

import { HeroTwoConfigV1 } from "@/config/types/pages/Hero/hero.types";
import { Stagger, StaggerItem } from "@/shared/animations/stagger";
import Image from "next/image";
import { HeroCta, heroHeadingClass, heroTextClass } from "./hero-style";

export function HeroTwo({ config }: { config: HeroTwoConfigV1 }) {
  const heightClass = config.layout?.heightClass ?? "h-[70vh] md:h-[85vh]";
  const overlayClass = config.overlay?.className ?? "bg-black/40";
  const align = config.layout?.align ?? "left";

  // When a merchant's own hero image already carries their branding (logo,
  // tagline baked into the photo — common with uploaded brand imagery), a
  // vertically-centered CTA collides with it. If the CTA is the only
  // content configured (no heading/description/eyebrow), anchor it to the
  // bottom and center it horizontally instead — there's no body text left
  // to justify a left edge, so `align` is overridden for this case.
  const buttonOnly =
    !config.content.eyebrow &&
    !config.content.heading &&
    !config.content.description &&
    !!config.content.cta?.label;

  const contentAlignClass =
    buttonOnly || align === "center"
      ? "items-center text-center"
      : "items-start text-left";

  const containerAlignClass = buttonOnly
    ? "flex-col items-center justify-end pb-12 md:pb-16"
    : align === "center"
      ? "justify-center"
      : "justify-start";

  const stripEnabled = config.bottomStrip?.enabled ?? true;
  const stripClass =
    config.bottomStrip?.className ?? "bg-primary text-primary-foreground";

  return (
    <section className="w-full">
      <div className={`relative w-full ${heightClass} overflow-hidden`}>
        <Image
          src={config.image.src}
          alt={config.image.alt ?? "Hero background"}
          fill
          priority
          sizes="100vw"
          className="hidden object-cover object-center md:block"
        />
        <Image
          src={config.image.mobileSrc || config.image.src}
          alt={config.image.mobileAlt ?? config.image.alt ?? "Hero background"}
          fill
          priority
          sizes="100vw"
          className="block object-cover object-center md:hidden"
        />

        <div className={`absolute inset-0 ${overlayClass}`} />

        <div
          className={`relative z-10 h-full px-6 md:px-10 flex ${containerAlignClass}`}
        >
          {/* ✅ Wrap hero content in Stagger */}
          <Stagger
            className={`w-full max-w-3xl flex flex-col justify-center ${contentAlignClass}`}
            delayChildren={0.05}
            staggerChildren={0.08}
          >
            {config.content.eyebrow ? (
              <StaggerItem>
                <h3 className="text-sm md:text-base font-semibold tracking-wide text-white/90 uppercase mb-6 drop-shadow-lg">
                  {config.content.eyebrow}
                </h3>
              </StaggerItem>
            ) : null}

            {config.content.heading ? (
              <StaggerItem y={14}>
                <h1
                  className={`${heroHeadingClass(config.layout?.headingSize, "text-3xl md:text-6xl")} font-bold text-white drop-shadow-xl capitalize`}
                >
                  {config.content.heading}
                </h1>
              </StaggerItem>
            ) : null}

            {config.content.description ? (
              <StaggerItem y={12}>
                <p
                  className={`mt-6 ${heroTextClass(config.layout?.textSize, "text-base md:text-xl")} text-white/90 drop-shadow font-medium`}
                >
                  {config.content.description}
                </p>
              </StaggerItem>
            ) : null}

            {config.content.cta?.label ? (
              <StaggerItem y={10}>
                <div className="mt-6 transition">
                  <HeroCta
                    cta={config.content.cta}
                    style={config.layout?.ctaStyle}
                  />
                </div>
              </StaggerItem>
            ) : null}
          </Stagger>
        </div>
      </div>

      {stripEnabled ? (
        <div className={`${stripClass} w-full text-center font-semibold`}>
          <div className="mx-auto max-w-7xl px-6 md:px-10 py-6 text-sm md:text-lg">
            {config.bottomStrip?.text}
          </div>
        </div>
      ) : null}
    </section>
  );
}
