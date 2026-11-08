"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import type {
  HeroFiveVideoV1,
  HeroVideoSourceV1,
} from "@/config/types/pages/Hero/hero.types";

const REDUCE_MOTION = "(prefers-reduced-motion: reduce)";

function subscribeToReduceMotion(onChange: () => void) {
  const query = window.matchMedia(REDUCE_MOTION);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

function videoAllowedHere() {
  if (window.matchMedia(REDUCE_MOTION).matches) return false;
  const connection = (
    navigator as Navigator & { connection?: { saveData?: boolean } }
  ).connection;
  return connection?.saveData !== true;
}

/**
 * Whether hero videos may play. Never on the server: the slide's photo
 * renders first and the video joins after hydration, so the photo stays
 * the first paint. Not for visitors who've asked for less motion, or for
 * less data (Data Saver), who keep the photo.
 */
export function useHeroVideoAllowed() {
  return useSyncExternalStore(
    subscribeToReduceMotion,
    videoAllowedHere,
    () => false,
  );
}

/**
 * How long a video that should be playing may sit still, with the page in
 * view, before it's started again; and, if it still hasn't moved after
 * the same again, given up for the photo so the slideshow carries on.
 */
const STALL_MS = 4000;

function typeOf(source: HeroVideoSourceV1) {
  if (source.type) return source.type;
  const path = source.src.split(/[?#]/)[0].toLowerCase();
  if (path.endsWith(".webm")) return "video/webm";
  if (path.endsWith(".mp4") || path.endsWith(".m4v")) return "video/mp4";
  return undefined;
}

/**
 * Where the video is: `ms` left to the end and `from` how much has gone
 * (0 to 1), and whether it's playing. `ms` is 0 when the file doesn't
 * say how long it is.
 */
export type HeroVideoRun = { ms: number; from: number; playing: boolean };

function runOf(el: HTMLVideoElement, playing: boolean): HeroVideoRun {
  const known = Number.isFinite(el.duration) && el.duration > 0;
  return {
    ms: known ? Math.max(el.duration - el.currentTime, 0) * 1000 : 0,
    from: known ? el.currentTime / el.duration : 0,
    playing,
  };
}

/**
 * A slide's background video, laid over its photo. It fades in once it's
 * actually playing, so the photo covers loading, and calls `onFail` when
 * it can't play at all (no format the browser takes, or the browser
 * refuses to start it, as iPhones do in Low Power Mode): the slide then
 * carries on as a photo.
 */
export function HeroSlideVideo({
  video,
  active,
  playing,
  loop,
  onRun,
  onEnded,
  onFail,
}: {
  video: HeroFiveVideoV1;
  /** The slide is showing. It starts from the top each time it comes round. */
  active: boolean;
  /** Showing and not paused. */
  playing: boolean;
  /** Repeat instead of ending, when nothing moves the slideshow on. */
  loop: boolean;
  /** Each time it starts, pauses, resumes, or recovers from buffering. */
  onRun: (run: HeroVideoRun) => void;
  onEnded: () => void;
  onFail: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [visible, setVisible] = useState(false);
  // Only ever rendered on the client (see useHeroVideoAllowed), so the
  // screen width is known. Chosen once: a rotated tablet keeps its cut.
  const [sources] = useState(() =>
    video.mobileSources?.length &&
    window.matchMedia("(max-width: 767px)").matches
      ? video.mobileSources
      : video.sources,
  );

  const onFailRef = useRef(onFail);
  const playingRef = useRef(playing);
  useEffect(() => {
    onFailRef.current = onFail;
    playingRef.current = playing;
  });

  const start = (el: HTMLVideoElement) => {
    // Set as a property too: React doesn't always write the attribute,
    // and a phone won't start a video with sound on its own.
    el.muted = true;
    el.play().catch((err: unknown) => {
      // Paused again before it got going: nothing wrong.
      if (err instanceof DOMException && err.name === "AbortError") return;
      onFailRef.current();
    });
  };

  const wasActive = useRef(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (active && !wasActive.current && el.currentTime > 0) el.currentTime = 0;
    wasActive.current = active;

    if (!playing) {
      el.pause();
      return;
    }
    start(el);
  }, [active, playing]);

  // A phone pauses the video when the page goes out of view (another app
  // or tab, the screen locked, a link followed and Back pressed) and
  // doesn't start it again on return, so the slideshow, waiting on the
  // video, would stay on this slide. Carry on from where it stopped.
  useEffect(() => {
    const resume = () => {
      const el = ref.current;
      if (!el || document.visibilityState !== "visible") return;
      if (playingRef.current && el.paused && !el.ended) start(el);
    };
    document.addEventListener("visibilitychange", resume);
    window.addEventListener("pageshow", resume);
    window.addEventListener("focus", resume);
    return () => {
      document.removeEventListener("visibilitychange", resume);
      window.removeEventListener("pageshow", resume);
      window.removeEventListener("focus", resume);
    };
  }, []);

  // The events above don't always arrive (it depends on the iOS version
  // and how the visitor left), and a video can stay frozen even after
  // play(): paused by the browser, stuck buffering, or stuck on a frame.
  // So while it should be playing and the page is in view, watch that it
  // moves. Still for STALL_MS: start it again. Still for as long again:
  // give up on it (onFail), and the slide carries on as a photo, so the
  // slideshow never waits on a video for good.
  useEffect(() => {
    const el = ref.current;
    if (!playing || !el) return;
    let last = el.currentTime;
    let stillFor = 0;
    let retried = false;
    const id = window.setInterval(() => {
      if (document.visibilityState !== "visible" || el.ended) {
        stillFor = 0;
        return;
      }
      if (el.currentTime !== last) {
        last = el.currentTime;
        stillFor = 0;
        retried = false;
        return;
      }
      stillFor += 1000;
      if (stillFor < STALL_MS) return;
      stillFor = 0;
      if (retried) {
        onFailRef.current();
      } else {
        retried = true;
        start(el);
      }
    }, 1000);
    return () => window.clearInterval(id);
  }, [playing]);

  return (
    <video
      ref={ref}
      muted
      playsInline
      loop={loop}
      preload={active ? "auto" : "none"}
      disablePictureInPicture
      disableRemotePlayback
      aria-hidden
      tabIndex={-1}
      onPlaying={(e) => {
        setVisible(true);
        onRun(runOf(e.currentTarget, true));
      }}
      onPause={(e) => onRun(runOf(e.currentTarget, false))}
      onEnded={onEnded}
      className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ${
        visible ? "opacity-100" : "opacity-0"
      }`}
    >
      {sources.map((source, idx) => (
        <source
          key={source.src}
          src={source.src}
          type={typeOf(source)}
          // The browser tries each in turn; only the last one failing
          // means there's nothing it can play.
          onError={idx === sources.length - 1 ? onFail : undefined}
        />
      ))}
    </video>
  );
}
