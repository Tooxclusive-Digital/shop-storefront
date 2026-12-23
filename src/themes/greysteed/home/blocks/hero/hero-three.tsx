"use client";

import { useState } from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import type { Swiper as SwiperInstance } from "swiper";
import { Autoplay } from "swiper/modules";

import "swiper/css";

import type { HeroThreeConfigV1 } from "@/config/types/pages/Hero/hero.types";
import { Stagger, StaggerItem } from "@/shared/animations/stagger";
import {
  HeroCta,
  heroAlignClasses,
  heroHeadingClass,
  heroTextClass,
} from "./hero-style";
import { CarouselControls } from "@/shared/ui/carousel-controls";

export function HeroThree({
  config,
  textAtBottomOnPhones = false,
}: {
  config: HeroThreeConfigV1;
  textAtBottomOnPhones?: boolean;
}) {
  const low = textAtBottomOnPhones;
  // Taller on a phone than it was (70vh): a portrait screen has the
  // height to spare, and the photo reads better near full-screen.
  const heightClass = config.layout?.heightClass ?? "h-[80svh] md:h-[85vh]";
  const overlayClass = config.overlay?.className ?? "bg-black/40";

  const showArrows = config.layout?.showArrows ?? true;
  const showDots = config.layout?.showDots ?? true;

  const autoplayEnabled = config.autoplay?.enabled ?? true;
  const autoplayMs = config.autoplay?.intervalMs ?? 6000;

  const slides = config.slides ?? [];

  const [swiper, setSwiper] = useState<SwiperInstance | null>(null);
  const [active, setActive] = useState(0);
  const count = slides.length;
  // One slide is a still hero: nothing to loop, rotate or step through.
  const rotates = count > 1;

  if (!slides.length) return null;

  return (
    <section className="w-full">
      <div className={`relative w-full ${heightClass} overflow-hidden`}>
        <Swiper
          modules={[Autoplay]}
          loop={rotates}
          autoplay={
            autoplayEnabled && rotates
              ? { delay: autoplayMs, disableOnInteraction: false }
              : false
          }
          onSwiper={setSwiper}
          onSlideChange={(sw) => setActive(sw.realIndex)}
          className="absolute inset-0 h-full hero-swiper"
        >
          {slides.map((slide, i) => {
            const content = {
              eyebrow: slide.content?.eyebrow ?? config.content?.eyebrow,
              heading: slide.content?.heading ?? config.content?.heading,
              description:
                slide.content?.description ?? config.content?.description,
              cta: slide.content?.cta ?? config.content?.cta,
            };

            // As in the single-image hero: a slide whose photo carries its
            // own wording, with only a button set, gets the button centred
            // at the bottom rather than over the middle of the photo.
            const buttonOnly =
              !content.eyebrow &&
              !content.heading &&
              !content.description &&
              !!content.cta?.label;
            const {
              content: slideContentAlign,
              container: slideContainerAlign,
            } = heroAlignClasses(
              config.layout?.align,
              buttonOnly,
              rotates,
              low,
            );

            const alt = slide.image.alt ?? `Hero image ${i + 1}`;
            // One h1 per page: later slides use h2.
            const Heading = i === 0 ? "h1" : "h2";

            return (
              <SwiperSlide key={i}>
                {/* Background image, with its phone version when set */}
                <div className="absolute inset-0">
                  <Image
                    src={slide.image.src}
                    alt={alt}
                    fill
                    priority={i === 0}
                    sizes="100vw"
                    className="hidden object-cover object-[center_35%] md:block"
                  />
                  <Image
                    src={slide.image.mobileSrc || slide.image.src}
                    alt={slide.image.mobileAlt ?? alt}
                    fill
                    priority={i === 0}
                    sizes="100vw"
                    className="block object-cover object-[center_35%] md:hidden"
                  />
                  <div className={`absolute inset-0 ${overlayClass}`} />
                </div>

                {/* Content */}
                <div
                  className={`relative z-10 h-full px-6 md:px-10 flex ${slideContainerAlign}`}
                >
                  <Stagger
                    className={`w-full max-w-3xl flex flex-col ${slideContentAlign}`}
                    delayChildren={0.05}
                    staggerChildren={0.08}
                  >
                    {content.eyebrow && (
                      <StaggerItem>
                        <h3
                          className={`${low ? "mb-3 text-xs md:mb-6 md:text-base" : "mb-6 text-sm md:text-base"} font-semibold tracking-wide text-white/90 uppercase drop-shadow-lg`}
                        >
                          {content.eyebrow}
                        </h3>
                      </StaggerItem>
                    )}

                    {content.heading && (
                      <StaggerItem y={14}>
                        <Heading
                          className={`${heroHeadingClass(config.layout?.headingSize, low ? "text-2xl md:text-6xl" : "text-3xl md:text-6xl", low)} text-white drop-shadow-xl ${
                            config.layout?.headingStyle === "display"
                              ? "font-heading font-normal leading-[0.98]"
                              : "font-bold capitalize"
                          }`}
                        >
                          {content.heading}
                        </Heading>
                      </StaggerItem>
                    )}

                    {content.description && (
                      <StaggerItem y={12}>
                        <p
                          className={`${low ? "mt-3 md:mt-6" : "mt-6"} ${heroTextClass(config.layout?.textSize, low ? "text-sm md:text-xl" : "text-base md:text-xl", low)} text-white/90 drop-shadow font-medium`}
                        >
                          {content.description}
                        </p>
                      </StaggerItem>
                    )}

                    {content.cta?.label && (
                      <StaggerItem y={10}>
                        <div className={low ? "mt-5 md:mt-6" : "mt-6"}>
                          <HeroCta
                            cta={content.cta}
                            style={config.layout?.ctaStyle}
                          />
                        </div>
                      </StaggerItem>
                    )}
                  </Stagger>
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>

        {rotates ? (
          <CarouselControls
            count={count}
            active={active}
            onPrev={() => swiper?.slidePrev()}
            onNext={() => swiper?.slideNext()}
            onSelect={(i) => swiper?.slideToLoop(i)}
            showArrows={showArrows}
            showDots={showDots}
            className="px-4 pb-4 md:px-6 md:pb-6"
          />
        ) : null}
      </div>

      {config.bottomStrip?.enabled !== false && (
        <div
          className={`${
            config.bottomStrip?.className ??
            "bg-primary text-primary-foreground"
          } w-full text-center font-semibold`}
        >
          <div className="mx-auto max-w-7xl px-6 md:px-10 py-6 text-sm md:text-lg">
            {config.bottomStrip?.text}
          </div>
        </div>
      )}
    </section>
  );
}
