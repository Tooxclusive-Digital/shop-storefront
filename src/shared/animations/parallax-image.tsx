"use client";

import * as React from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { DURATION, EASE } from "./motion-tokens";

/**
 * Scroll-linked parallax for a single image. The image is over-scaled and
 * drifts against the scroll direction, which gives a flat photo apparent
 * depth as the section passes.
 *
 * Kept subtle on purpose: `strength` is a percentage of the container
 * height, and anything past ~20 starts to read as a broken sticky header
 * rather than as depth.
 */
export function ParallaxImage({
  children,
  className,
  strength = 12,
}: {
  children: React.ReactNode;
  className?: string;
  /** Drift distance as a % of container height. Sane range: 6–20. */
  strength?: number;
}) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: ref,
    // Runs from the moment the element's top hits the viewport bottom
    // until its bottom leaves the top — the full time it's on screen.
    offset: ["start end", "end start"],
  });

  // Spring-smoothed so trackpad/momentum scrolling doesn't jitter the
  // image. Without this, parallax reads as noise on high-frequency input.
  const smooth = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    restDelta: 0.001,
  });

  const y = useTransform(smooth, [0, 1], [`-${strength}%`, `${strength}%`]);

  if (reduce) {
    return (
      <div className={`overflow-hidden ${className ?? ""}`}>{children}</div>
    );
  }

  return (
    <div ref={ref} className={`overflow-hidden ${className ?? ""}`}>
      {/* Scaled past 100% so the drift never exposes an empty edge. The
          scale must exceed 2 * strength to stay covered at both extremes. */}
      <motion.div
        style={{ y, scale: 1 + (strength * 2.4) / 100 }}
        className="h-full w-full will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Slow continuous zoom on an image once it enters view — the "Ken Burns"
 * move. Used on heroes and editorial blocks to keep a static photo from
 * feeling like a dead placeholder.
 *
 * Runs once and stops, rather than looping: a permanently-drifting hero
 * is distracting and burns battery on mobile.
 */
export function KenBurns({
  children,
  className,
  from = 1,
  to = 1.08,
  duration = 8,
  trigger = "inView",
  active = true,
}: {
  children: React.ReactNode;
  className?: string;
  from?: number;
  to?: number;
  /** Seconds. Long — the zoom should be barely perceptible frame to frame. */
  duration?: number;
  /** "mount" plays immediately, for above-the-fold use. */
  trigger?: "inView" | "mount";
  /** When false the zoom resets and holds — lets a slideshow run the
   *  effect only on the slide that is actually showing. */
  active?: boolean;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <div className={`overflow-hidden ${className ?? ""}`}>{children}</div>
    );
  }

  return (
    <div className={`overflow-hidden ${className ?? ""}`}>
      <motion.div
        className="h-full w-full will-change-transform"
        initial={{ scale: from }}
        {...(trigger === "mount"
          ? { animate: { scale: active ? to : from } }
          : {
              whileInView: { scale: to },
              viewport: { once: true, amount: 0.1 },
            })}
        transition={{ duration, ease: "linear" }}
      >
        {children}
      </motion.div>
    </div>
  );
}

/**
 * Image that uncovers itself behind a sliding panel, then settles from a
 * slight over-scale. Two coordinated moves reading as one — the premium
 * alternative to fading an image in.
 */
export function ImageUnveil({
  children,
  className,
  direction = "up",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  /** Direction the covering panel exits toward. */
  direction?: "up" | "down" | "left" | "right";
  delay?: number;
}) {
  const reduce = useReducedMotion();

  if (reduce) {
    return (
      <div className={`overflow-hidden ${className ?? ""}`}>{children}</div>
    );
  }

  const exit = {
    up: { y: "-100%" },
    down: { y: "100%" },
    left: { x: "-100%" },
    right: { x: "100%" },
  }[direction];

  return (
    <motion.div
      className={`relative overflow-hidden ${className ?? ""}`}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
    >
      {/* The image lags the panel slightly and settles out of an
          over-scale, so it feels revealed rather than simply exposed. */}
      <motion.div
        className="h-full w-full will-change-transform"
        variants={{
          hidden: { scale: 1.16 },
          show: {
            scale: 1,
            transition: {
              duration: DURATION.editorial,
              ease: EASE.glide,
              delay,
            },
          },
        }}
      >
        {children}
      </motion.div>

      {/* currentColor lets the caller match the panel to the section
          background with a normal text-* class. */}
      <motion.div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-current"
        variants={{
          hidden: { x: "0%", y: "0%" },
          show: {
            ...exit,
            transition: { duration: DURATION.slow, ease: EASE.glide, delay },
          },
        }}
      />
    </motion.div>
  );
}
