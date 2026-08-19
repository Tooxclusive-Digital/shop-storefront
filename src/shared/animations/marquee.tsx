"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";

/**
 * Continuously scrolling strip — press logos, shipping promises, category
 * words. A staple of premium storefronts because it fills a full-bleed
 * band with movement without demanding attention.
 *
 * The content is rendered twice and the track translates exactly -50%, so
 * the second copy lands precisely where the first began and the loop is
 * seamless at any content width. Duplicating in JS (rather than animating
 * `background-position` or using a fixed pixel distance) is what keeps it
 * seam-free when the item count or font metrics change.
 */
export function Marquee({
  children,
  className,
  speed = 40,
  direction = "left",
  pauseOnHover = true,
  gap = "3rem",
}: {
  children: React.ReactNode;
  className?: string;
  /** Seconds for one full cycle. Higher = slower. */
  speed?: number;
  direction?: "left" | "right";
  pauseOnHover?: boolean;
  /** Space between repeated items; also the seam gap between copies. */
  gap?: string;
}) {
  const reduce = useReducedMotion();

  // A permanently-moving strip is exactly what prefers-reduced-motion is
  // for (it can trigger vestibular symptoms), so fall back to a static,
  // wrapping row rather than a paused track.
  if (reduce) {
    return (
      <div
        className={`flex flex-wrap justify-center ${className ?? ""}`}
        style={{ gap }}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      className={`group relative flex overflow-hidden ${className ?? ""}`}
      // Fades both ends into the background so items don't pop in at a
      // hard edge. Masking beats overlaying gradients: it works on any
      // background colour, including imagery.
      style={{
        maskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
        WebkitMaskImage:
          "linear-gradient(to right, transparent, black 8%, black 92%, transparent)",
      }}
    >
      {[0, 1].map((copy) => (
        <motion.div
          key={copy}
          className={`flex shrink-0 items-center ${
            pauseOnHover ? "group-hover:[animation-play-state:paused]" : ""
          }`}
          style={{ gap, paddingRight: gap }}
          animate={{ x: direction === "left" ? ["0%", "-100%"] : ["-100%", "0%"] }}
          transition={{
            duration: speed,
            ease: "linear",
            repeat: Infinity,
            repeatType: "loop",
          }}
          // The duplicate is decorative repetition — announcing it twice
          // would make a screen reader read the whole strip over again.
          aria-hidden={copy === 1}
        >
          {children}
        </motion.div>
      ))}
    </div>
  );
}
