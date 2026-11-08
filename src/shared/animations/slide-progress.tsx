"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { EASE } from "./motion-tokens";

export type SlideProgressItem = { label: string };

/**
 * Segmented slide indicator — one rule per slide with its name beneath,
 * and a dot that travels the active segment in time with autoplay. The
 * line doubles as a countdown, so the indicator answers "where am I",
 * "what's here", and "how long until it moves" at once. Dots answer only
 * the first.
 *
 * Timing is driven off `activeIndex` + `intervalMs` rather than a ticking
 * progress state: one CSS-composited transform per slide instead of a
 * re-render per frame.
 */
export function SlideProgress({
  items,
  activeIndex,
  onSelect,
  intervalMs,
  isPlaying = true,
  startAt = 0,
  runId,
  className,
}: {
  items: SlideProgressItem[];
  activeIndex: number;
  onSelect: (index: number) => void;
  /** Autoplay interval; drives the travelling dot. Omit when not autoplaying,
   * or, with isPlaying, while the slide's length isn't known yet (a video
   * still loading): the segment then waits at `startAt`. */
  intervalMs?: number;
  /** False pauses the dot where it is (e.g. pointer over the hero). */
  isPlaying?: boolean;
  /** How much of the slide has already run, 0 to 1: a video that resumes
   * part-way through carries on from there over the `intervalMs` left. */
  startAt?: number;
  /** Change it to restart the run (e.g. a video re-synced after buffering). */
  runId?: string | number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  // The dot animates from 0 only when it's genuinely a new slide, so
  // pausing doesn't restart the run. Keyed remount is what resets it.
  const runKey = `${activeIndex}-${isPlaying}-${runId ?? ""}`;
  const animate = !reduce && isPlaying && !!intervalMs;
  const waiting = !reduce && isPlaying && !intervalMs;
  const from = Math.min(Math.max(startAt, 0), 1);

  return (
    <div className={className}>
      <div className="flex w-full items-start gap-3 md:gap-5">
        {items.map((item, i) => {
          const isActive = i === activeIndex;
          const isPast = i < activeIndex;

          return (
            <button
              key={i}
              type="button"
              onClick={() => onSelect(i)}
              aria-label={`Go to slide ${i + 1}: ${item.label}`}
              aria-current={isActive ? "true" : undefined}
              className="group flex-1 cursor-pointer text-left"
            >
              {/* The rail. Fixed 1px height with the fill and dot layered
                  on top, so segment width can flex without affecting it. */}
              <div className="relative h-px w-full bg-white/35">
                {/* Completed segments stay lit; the active one fills as
                    its timer runs. */}
                <motion.div
                  key={`fill-${runKey}`}
                  className="absolute inset-y-0 left-0 bg-white origin-left"
                  initial={{ scaleX: isPast ? 1 : isActive ? from : 0 }}
                  animate={{
                    scaleX: isPast ? 1 : isActive ? (waiting ? from : 1) : 0,
                  }}
                  transition={
                    isActive && animate
                      ? { duration: intervalMs! / 1000, ease: "linear" }
                      : { duration: 0.4, ease: EASE.out }
                  }
                  style={{ width: "100%" }}
                />

                {isActive ? (
                  <motion.span
                    key={`dot-${runKey}`}
                    aria-hidden
                    className="absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-white shadow-[0_0_0_3px_rgba(0,0,0,0.12)]"
                    initial={{ left: `${from * 100}%`, x: "-50%", opacity: 0 }}
                    animate={{
                      left: animate ? "100%" : waiting ? `${from * 100}%` : "0%",
                      x: "-50%",
                      opacity: 1,
                    }}
                    transition={
                      animate
                        ? {
                            left: { duration: intervalMs! / 1000, ease: "linear" },
                            opacity: { duration: 0.3 },
                          }
                        : { duration: 0.3, ease: EASE.out }
                    }
                  />
                ) : null}
              </div>

              <span
                className={`mt-3 block truncate text-sm md:text-base transition-colors duration-300 ${
                  isActive
                    ? "text-white"
                    : "text-white/60 group-hover:text-white/90"
                }`}
              >
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/**
 * Circular play/pause toggle with a ring that fills as the autoplay
 * interval elapses — a second, glanceable read on the same timer, plus
 * direct control over the slideshow.
 *
 * The ring is an SVG circle animated via stroke-dashoffset; a conic
 * gradient can't be transitioned smoothly across browsers.
 */
export function SlideRingButton({
  onClick,
  intervalMs,
  activeIndex,
  isPlaying = true,
  startAt = 0,
  runId,
  className,
}: {
  /** Toggles playback. */
  onClick: () => void;
  /** As SlideProgress: omitted while playing, the ring waits at `startAt`. */
  intervalMs?: number;
  /** Remounts the ring so it restarts each slide. */
  activeIndex: number;
  isPlaying?: boolean;
  /** As SlideProgress: how much of the slide has already run, 0 to 1. */
  startAt?: number;
  /** As SlideProgress: change it to restart the run. */
  runId?: string | number;
  className?: string;
}) {
  const reduce = useReducedMotion();
  const animate = !reduce && isPlaying && !!intervalMs;
  const waiting = !reduce && isPlaying && !intervalMs;
  const from = Math.min(Math.max(startAt, 0), 1);

  const R = 22;
  const CIRC = 2 * Math.PI * R;

  return (
    <button
      type="button"
      onClick={onClick}
      // The label names the action, not the state — a screen reader
      // should hear what pressing it does.
      aria-label={isPlaying ? "Pause slideshow" : "Play slideshow"}
      aria-pressed={!isPlaying}
      className={`group relative grid h-12 w-12 shrink-0 cursor-pointer place-items-center ${className ?? ""}`}
    >
      <svg
        viewBox="0 0 48 48"
        className="absolute inset-0 h-full w-full -rotate-90"
        aria-hidden
      >
        <circle cx="24" cy="24" r={R} fill="none" stroke="rgba(255,255,255,0.3)" strokeWidth="1" />
        <motion.circle
          key={`${activeIndex}-${isPlaying}-${runId ?? ""}`}
          cx="24"
          cy="24"
          r={R}
          fill="none"
          stroke="white"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeDasharray={CIRC}
          initial={{ strokeDashoffset: CIRC * (1 - from) }}
          animate={{
            strokeDashoffset: animate ? 0 : waiting ? CIRC * (1 - from) : CIRC,
          }}
          transition={
            animate
              ? { duration: intervalMs! / 1000, ease: "linear" }
              : { duration: 0.3 }
          }
        />
      </svg>

      <svg
        viewBox="0 0 24 24"
        className="h-5 w-5 text-white transition-opacity duration-300 group-hover:opacity-80"
        fill="currentColor"
        aria-hidden
      >
        {isPlaying ? (
          // Two bars — pause.
          <>
            <rect x="7" y="5" width="3.5" height="14" rx="0.75" />
            <rect x="13.5" y="5" width="3.5" height="14" rx="0.75" />
          </>
        ) : (
          // Triangle nudged right of centre so it reads as optically
          // centred inside the ring.
          <path d="M8 5v14l11-7z" />
        )}
      </svg>
    </button>
  );
}
