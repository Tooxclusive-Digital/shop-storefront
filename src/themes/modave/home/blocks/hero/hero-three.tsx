/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useId } from "react";
import Image from "next/image";
import { Swiper, SwiperSlide } from "swiper/react";
import { Autoplay, Navigation, Pagination } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";

import type { HeroThreeConfigV1 } from "@/config/types/pages/Hero/hero.types";
import { Stagger, StaggerItem } from "@/shared/animations/stagger";
import { HeroCta, heroHeadingClass, heroTextClass } from "./hero-style";
import { ChevronLeft, ChevronRight } from "lucide-react";

export function HeroThree({ config }: { config: HeroThreeConfigV1 }) {
  const heightClass = config.layout?.heightClass ?? "h-[70vh] md:h-[85vh]";
  const overlayClass = config.overlay?.className ?? "bg-black/40";
  const align = config.layout?.align ?? "left";

  const contentAlignClass =
    align === "center" ? "items-center text-center" : "items-start text-left";
  const containerAlignClass =
    align === "center" ? "justify-center" : "justify-start";

  const showArrows = config.layout?.showArrows ?? true;
  const showDots = config.layout?.showDots ?? true;

  const autoplayEnabled = config.autoplay?.enabled ?? true;
  const autoplayMs = config.autoplay?.intervalMs ?? 6000;

  const slides = config.slides ?? [];

  const navId = useId();
  const count = slides.length;
  // One slide is a still hero: nothing to loop, rotate or step through.
  const rotates = count > 1;
  const prevClass = `hero-prev-${navId}`;
  const nextClass = `hero-next-${navId}`;

  if (!slides.length) return null;

  return (
    <section className="w-full">
      <div className={`relative w-full ${heightClass} overflow-hidden`}>
        <Swiper
          modules={[Autoplay, Navigation, Pagination]}
          loop={rotates}
          autoplay={
            autoplayEnabled && rotates
              ? { delay: autoplayMs, disableOnInteraction: false }
              : false
          }
          navigation={{
            prevEl: `.${prevClass}`,
            nextEl: `.${nextClass}`,
          }}
          pagination={showDots && rotates ? { clickable: true } : false}
          className="absolute inset-0 h-full hero-swiper"
          style={
            {
              // Swiper CSS variables
              ["--swiper-theme-color" as any]: "var(--primary)",
              ["--swiper-pagination-color" as any]: "var(--primary)",
              ["--swiper-navigation-color" as any]: "var(--primary)",
              ["--swiper-pagination-bullet-inactive-color" as any]:
                "rgba(255,255,255,0.55)",
              ["--swiper-pagination-bullet-inactive-opacity" as any]: 1,
              ["--swiper-pagination-bullet-size" as any]: "15px",
              ["--swiper-navigation-size" as any]: "32px",
            } as React.CSSProperties
          }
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
            const slideContentAlign = buttonOnly
              ? "items-center text-center"
              : contentAlignClass;
            const slideContainerAlign = buttonOnly
              ? "flex-col items-center justify-end pb-12 md:pb-16"
              : containerAlignClass;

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
                    className={`w-full max-w-3xl flex flex-col justify-center ${slideContentAlign}`}
                    delayChildren={0.05}
                    staggerChildren={0.08}
                  >
                    {content.eyebrow && (
                      <StaggerItem>
                        <h3 className="text-sm md:text-base font-semibold tracking-wide text-white/90 uppercase mb-6 drop-shadow-lg">
                          {content.eyebrow}
                        </h3>
                      </StaggerItem>
                    )}

                    {content.heading && (
                      <StaggerItem y={14}>
                        <Heading
                          className={`${heroHeadingClass(config.layout?.headingSize, "text-3xl md:text-6xl")} font-bold text-white drop-shadow-xl capitalize`}
                        >
                          {content.heading}
                        </Heading>
                      </StaggerItem>
                    )}

                    {content.description && (
                      <StaggerItem y={12}>
                        <p
                          className={`mt-6 ${heroTextClass(config.layout?.textSize, "text-base md:text-xl")} text-white/90 drop-shadow font-medium`}
                        >
                          {content.description}
                        </p>
                      </StaggerItem>
                    )}

                    {content.cta?.label && (
                      <StaggerItem y={10}>
                        <div className="mt-6">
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

        {/* Inside the hero's own box, so they centre on the photo rather
            than on whatever positioned element is further up the page. */}
        {showArrows && rotates && (
          <>
            <button
              type="button"
              className={`${prevClass} absolute left-4 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-md transition-all duration-200 hover:bg-black hover:text-white md:flex`}
              aria-label="Previous slide"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>

            <button
              type="button"
              className={`${nextClass} absolute right-4 top-1/2 z-20 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white text-black shadow-md transition-all duration-200 hover:bg-black hover:text-white md:flex`}
              aria-label="Next slide"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}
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
