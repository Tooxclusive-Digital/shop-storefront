"use client";

import { HeroOneConfigV1 } from "@/config/types/pages/Hero/hero.types";
import { HeroCta, heroHeadingClass, heroTextClass } from "./hero-style";

export function HeroOne({
  config,
  textAtBottomOnPhones = false,
}: {
  config: HeroOneConfigV1;
  textAtBottomOnPhones?: boolean;
}) {
  const low = textAtBottomOnPhones;
  const heightClass = config.layout?.heightClass ?? "h-[70vh] md:h-[85vh]";
  const overlayClass = config.overlay?.className ?? "bg-black/30";

  return (
    <section className={`relative w-full ${heightClass} overflow-hidden`}>
      <video
        className="absolute inset-0 h-full w-full object-cover"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        poster={config.video.poster}
      >
        <source
          src={config.video.src}
          type={config.video.type ?? "video/mp4"}
        />
      </video>

      <div className={`absolute inset-0 ${overlayClass}`} />

      {(() => {
        // When a merchant's own hero image already carries their branding
        // (logo, tagline baked into the photo — common with uploaded
        // brand imagery), a centered CTA collides with it. If the CTA is
        // the only content configured (no heading/description), anchor it
        // to the bottom instead, clear of that busy center zone.
        const buttonOnly =
          !config.content.heading &&
          !config.content.description &&
          !!config.content.cta?.label;

        return (
          <div
            className={
              config.layout?.contentClassName ??
              (buttonOnly
                ? "relative z-10 flex h-full flex-col items-center justify-end text-center px-6 pb-12 md:pb-16"
                : low
                  ? "relative z-10 flex h-full flex-col items-center justify-end text-center px-6 pb-12 md:justify-center md:pb-0"
                  : "relative z-10 flex h-full flex-col items-center justify-center text-center px-6")
            }
          >
            {config.content.heading ? (
              <h1
                className={`${heroHeadingClass(config.layout?.headingSize, low ? "text-2xl md:text-5xl" : "text-4xl md:text-5xl", low)} font-bold text-white drop-shadow-xl`}
              >
                {config.content.heading}
              </h1>
            ) : null}

            {config.content.description ? (
              <p
                className={`${low ? "mt-3 md:mt-4" : "mt-4"} max-w-lg ${heroTextClass(config.layout?.textSize, low ? "text-base md:text-4xl" : "text-xl md:text-4xl", low)} text-white/90 drop-shadow`}
              >
                {config.content.description}
              </p>
            ) : null}

            {config.content.cta?.label ? (
              <div className={`${low ? "mt-5 md:mt-6" : "mt-6"} transition`}>
                <HeroCta
                  cta={config.content.cta}
                  style={config.layout?.ctaStyle}
                />
              </div>
            ) : null}
          </div>
        );
      })()}
    </section>
  );
}
