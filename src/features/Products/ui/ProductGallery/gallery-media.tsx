"use client";

import { useEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";
import { Play } from "lucide-react";
import { PRODUCT_IMAGE_PLACEHOLDER } from "@/shared/constants/images";

/**
 * A product gallery's slides: its photos, then its video when it has one.
 * The video is always the last slide, after every photo (a colour's own
 * photos included), so the first thing a shopper sees is still a photo.
 */
export type GallerySlide = { src: string; video?: boolean };

export function buildSlides(
  photos: string[],
  video?: { src: string } | null,
): GallerySlide[] {
  const slides: GallerySlide[] = photos.map((src) => ({ src }));
  if (!slides.length && !video?.src) {
    slides.push({ src: PRODUCT_IMAGE_PLACEHOLDER });
  }
  if (video?.src) slides.push({ src: video.src, video: true });
  return slides;
}

/**
 * Which slides get a thumbnail when only `max` fit: the first photos and,
 * always, the video, which would otherwise be the one cut off.
 */
export function thumbIndexes(slides: GallerySlide[], max: number): number[] {
  const all = slides.map((_, i) => i);
  if (slides.length <= max) return all;
  const last = slides.length - 1;
  if (!slides[last]?.video) return all.slice(0, max);
  return [...all.slice(0, max - 1), last];
}

/**
 * The video slide: muted, looping and inline, playing only while it's on
 * screen. A shopper who asked for less motion gets it paused with
 * controls instead.
 */
export function GalleryVideo({
  src,
  label,
  className = "absolute inset-0 h-full w-full object-cover",
}: {
  src: string;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement | null>(null);
  const reduceMotion = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el || reduceMotion) return;
    // Set as a property too: React doesn't always write the attribute,
    // and a phone won't start a video with sound on its own.
    el.muted = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) el.play().catch(() => {});
        else el.pause();
      },
      { threshold: 0.25 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [src, reduceMotion]);

  return (
    <video
      ref={ref}
      key={src}
      src={src}
      muted
      loop
      playsInline
      preload="metadata"
      controls={!!reduceMotion}
      aria-label={label}
      className={className}
    />
  );
}

/** The video's thumbnail: its first frame under a play mark. */
export function VideoThumb({ src }: { src: string }) {
  return (
    <>
      <video
        // #t asks for the first frame; without it iOS shows nothing.
        src={`${src}#t=0.1`}
        muted
        playsInline
        preload="metadata"
        tabIndex={-1}
        aria-hidden
        className="absolute inset-0 h-full w-full bg-muted object-cover"
      />
      <span className="absolute inset-0 flex items-center justify-center bg-black/10">
        <span className="flex size-6 items-center justify-center rounded-full bg-background/90 text-foreground shadow-sm">
          <Play className="size-3 translate-x-px fill-current" aria-hidden />
        </span>
      </span>
    </>
  );
}

/**
 * Swipe left or right across a gallery to step through it, on touch
 * screens. Short or mostly vertical moves are left alone, so the page
 * still scrolls.
 */
export function useSwipe(onPrev: () => void, onNext: () => void) {
  const start = useRef<{ x: number; y: number } | null>(null);
  return {
    onTouchStart: (e: React.TouchEvent) => {
      const t = e.touches[0];
      start.current = t ? { x: t.clientX, y: t.clientY } : null;
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const from = start.current;
      const t = e.changedTouches[0];
      start.current = null;
      if (!from || !t) return;
      const dx = t.clientX - from.x;
      const dy = t.clientY - from.y;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
      if (dx < 0) onNext();
      else onPrev();
    },
  };
}
