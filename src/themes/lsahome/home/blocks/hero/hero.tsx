"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import type { HeroConfigV1 } from "@/config/types/pages/Hero/hero.types";
import { Stagger, StaggerItem } from "@/shared/animations/stagger";
import { KenBurns } from "@/shared/animations/parallax-image";
import { TextReveal } from "@/shared/animations/text-reveal";
import { Magnetic } from "@/shared/animations/magnetic";
import { SlideProgress, SlideRingButton } from "@/shared/animations/slide-progress";
import { Button } from "@/shared/ui/button";
import {
  HeroSlideVideo,
  useHeroVideoAllowed,
  type HeroVideoRun,
} from "./hero-slide-video";

/**
 * lsahome owns its hero end-to-end — no delegation to another theme's
 * dispatcher or variants, even for the "V5" shape this theme is the only
 * consumer of today.
 */
export function Hero({ hero }: { hero?: HeroConfigV1 }) {
  const isV5 = !!hero && hero.enabled !== false && hero.variant === "V5";
  const slides = isV5 && hero.images?.length ? hero.images : undefined;
  const [activeSlide, setActiveSlide] = useState(0);
  // Held only by the explicit pause control — hovering the hero does not
  // stop the slideshow, so the progress dot keeps travelling under the
  // cursor rather than freezing when a pointer happens to cross it.
  const [isPaused, setIsPaused] = useState(false);

  const autoplayEnabled = (isV5 && hero.autoplay?.enabled) ?? true;
  const intervalMs = (isV5 && hero.autoplay?.intervalMs) || 6000;

  // A video slide stays up for the video, not the interval. Its timing
  // comes from the video each time it starts playing; until then the
  // slide waits. A video that can't play leaves a photo slide.
  const videoAllowed = useHeroVideoAllowed();
  const [failedVideos, setFailedVideos] = useState<number[]>([]);
  const [videoRun, setVideoRun] = useState<
    (HeroVideoRun & { slide: number; id: number }) | null
  >(null);
  const playsVideo = (idx: number) =>
    videoAllowed && !!slides?.[idx]?.video && !failedVideos.includes(idx);

  const activeIsVideo = playsVideo(activeSlide);
  const activeVideoRun =
    activeIsVideo && videoRun?.slide === activeSlide ? videoRun : null;
  // What's left of the active slide's dwell, and how much has gone. A
  // paused or not-yet-started video leaves it undefined: the slide waits.
  const runMs = activeIsVideo
    ? activeVideoRun?.playing
      ? activeVideoRun.ms || intervalMs
      : undefined
    : intervalMs;
  const runFrom = activeVideoRun?.from ?? 0;
  const runId = activeVideoRun?.id ?? (activeIsVideo ? "waiting" : "photo");
  const slideCount = slides?.length ?? 0;
  const advances = slideCount > 1 && autoplayEnabled;

  // Each visit to a slide starts its timing afresh: a video's position
  // from its last time round mustn't carry over.
  const goTo = (idx: number) => {
    setActiveSlide(idx);
    setVideoRun(null);
  };

  useEffect(() => {
    if (!advances || isPaused || !runMs) return;
    const timer = setTimeout(() => {
      // Only from the slide it was set for: a video's own end can move
      // the slideshow on a moment earlier, and must not be doubled.
      setActiveSlide((i) => (i === activeSlide ? (i + 1) % slideCount : i));
      setVideoRun(null);
    }, runMs);
    return () => clearTimeout(timer);
    // activeSlide restarts the timer on manual selection, so a click
    // gives the new slide a full dwell rather than the stub of the old one.
    // runId restarts it when a video resumes or recovers from buffering.
  }, [advances, slideCount, runMs, runId, isPaused, activeSlide]);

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

  // On phones the text otherwise covers the middle of the slide. "bottom"
  // drops it to the foot, a size smaller with tighter gaps, the button
  // level with the pause control, so a video's subject stays in view.
  const low = slides?.[activeSlide]?.mobileContentPosition === "bottom";

  const activeContent = {
    ...hero.content,
    ...(slides ? slides[activeSlide]?.content : undefined),
  };

  if (hero?.enabled === false) return null;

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
              {/* Slow push on the visible slide only. Duration runs past
                  the autoplay interval so the zoom never visibly lands —
                  it is still moving when the crossfade takes over. */}
              <KenBurns
                className="h-full w-full"
                trigger="mount"
                active={idx === activeSlide}
                to={1.1}
                duration={intervalMs / 1000 + 3}
              >
                <Image
                  src={slide.src}
                  alt={slide.alt ?? "Hero background"}
                  fill
                  priority={idx === 0}
                  // The first slide is the page's largest paint. Next 16's
                  // priority preloads it but no longer marks it high
                  // priority, so the browser can queue it behind scripts.
                  fetchPriority={idx === 0 ? "high" : undefined}
                  sizes="100vw"
                  className={`object-cover object-center ${
                    slide.mobileSrc ? "hidden md:block" : ""
                  }`}
                />
                {slide.mobileSrc ? (
                  <Image
                    src={slide.mobileSrc}
                    alt={slide.alt ?? "Hero background"}
                    fill
                    priority={idx === 0}
                    fetchPriority={idx === 0 ? "high" : undefined}
                    sizes="100vw"
                    className="object-cover object-center md:hidden"
                  />
                ) : null}
              </KenBurns>

              {slide.video && playsVideo(idx) ? (
                <HeroSlideVideo
                  video={slide.video}
                  active={idx === activeSlide}
                  playing={idx === activeSlide && !isPaused}
                  loop={!advances}
                  onRun={(run) =>
                    setVideoRun((prev) => ({
                      ...run,
                      slide: idx,
                      id: (prev?.id ?? 0) + 1,
                    }))
                  }
                  onEnded={() => {
                    if (!advances) return;
                    setActiveSlide((i) => (i === idx ? (i + 1) % slideCount : i));
                    setVideoRun(null);
                  }}
                  onFail={() =>
                    setFailedVideos((failed) =>
                      failed.includes(idx) ? failed : [...failed, idx],
                    )
                  }
                />
              ) : null}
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
            fetchPriority="high"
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
          <div className="absolute inset-x-0 bottom-0 z-20 px-6 pb-8 md:px-10 md:pb-10">
            <div className="mx-auto w-full max-w-352">
              {/* Sits above the rail, right-aligned — not inline with the
                  segments, so it never competes with them for width. */}
              <div className="mb-4 flex justify-end">
                <SlideRingButton
                  activeIndex={activeSlide}
                  intervalMs={autoplayEnabled ? runMs : undefined}
                  isPlaying={autoplayEnabled && !isPaused}
                  startAt={runFrom}
                  runId={runId}
                  onClick={() => setIsPaused((prev) => !prev)}
                />
              </div>

              <SlideProgress
                items={slides.map((slide, idx) => ({
                  label:
                    slide.label ??
                    slide.content?.heading ??
                    hero.content?.heading ??
                    `Slide ${idx + 1}`,
                }))}
                activeIndex={activeSlide}
                onSelect={(idx) => {
                  if (idx !== activeSlide) goTo(idx);
                }}
                intervalMs={autoplayEnabled ? runMs : undefined}
                isPlaying={autoplayEnabled && !isPaused}
                startAt={runFrom}
                runId={runId}
              />
            </div>
          </div>
        ) : null}

        <div
          // Bottom padding clears the progress indicator so a long
          // heading can't run underneath it. Text at the bottom on phones
          // comes down beside the pause control, clear of the rail.
          className={`relative z-10 h-full px-6 ${
            low ? "pb-20" : "pb-28"
          } md:px-10 md:pb-32 flex ${containerAlignClass}`}
        >
          <Stagger
            key={activeSlide}
            className={`w-full max-w-2xl flex flex-col ${
              low ? "justify-end md:justify-center" : "justify-center"
            } ${contentAlignClass}`}
            delayChildren={0.05}
            staggerChildren={0.08}
          >
            {activeContent.eyebrow ? (
              <StaggerItem>
                <p
                  className={`text-xs md:text-sm font-semibold tracking-widest text-white/90 uppercase ${
                    low ? "mb-3 md:mb-5" : "mb-5"
                  }`}
                >
                  {activeContent.eyebrow}
                </p>
              </StaggerItem>
            ) : null}

            <StaggerItem y={14}>
              {/* trigger="mount": the hero is already in view, so an
                  in-view trigger would fire once and never again on the
                  per-slide content swap. The Stagger key remounts this. */}
              <TextReveal
                as="h1"
                trigger="mount"
                className={`font-heading ${
                  low ? "text-3xl" : "text-4xl"
                } md:text-6xl font-semibold text-white`}
                stagger={0.05}
              >
                {activeContent.heading}
              </TextReveal>
            </StaggerItem>

            {activeContent.description ? (
              <StaggerItem y={12}>
                <p
                  className={`${
                    low ? "mt-3 text-sm md:mt-5" : "mt-5 text-base"
                  } md:text-lg text-white/90`}
                >
                  {activeContent.description}
                </p>
              </StaggerItem>
            ) : null}

            {activeContent.cta ? (
              <StaggerItem y={10}>
                <div className={low ? "mt-6 md:mt-8" : "mt-8"}>
                  <Magnetic className="inline-block" strength={0.3} radius={70}>
                    <Link href={activeContent.cta.href}>
                      <Button>{activeContent.cta.label}</Button>
                    </Link>
                  </Magnetic>
                </div>
              </StaggerItem>
            ) : null}
          </Stagger>
        </div>
      </div>
    </section>
  );
}
