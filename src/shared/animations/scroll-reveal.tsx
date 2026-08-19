"use client";

import * as React from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { DISTANCE, DURATION, EASE, STAGGER, VIEWPORT } from "./motion-tokens";

type Direction = "up" | "down" | "left" | "right" | "none";

function offset(direction: Direction, distance: number) {
  switch (direction) {
    case "up":
      return { y: distance };
    case "down":
      return { y: -distance };
    case "left":
      return { x: -distance };
    case "right":
      return { x: distance };
    default:
      return {};
  }
}

/**
 * The general-purpose scroll reveal, on the shared motion tokens.
 *
 * Supersedes SectionReveal / RevealFromSide, which had diverging viewport
 * settings and hardcoded timings; this one adds an optional `blur` and a
 * subtle scale, which together read far more like film than a plain fade.
 */
export function ScrollReveal({
  children,
  className,
  direction = "up",
  distance = DISTANCE.base,
  delay = 0,
  duration = DURATION.base,
  blur = false,
  scale = false,
}: {
  children: React.ReactNode;
  className?: string;
  direction?: Direction;
  distance?: number;
  delay?: number;
  duration?: number;
  /** Adds a defocus-to-focus pass. Costly to composite — use on hero-level
   *  elements, not on every card in a grid. */
  blur?: boolean;
  /** Settles from a slight over-scale. Reads as depth. */
  scale?: boolean;
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;

  return (
    <motion.div
      className={className}
      initial={{
        opacity: 0,
        ...offset(direction, distance),
        ...(scale ? { scale: 0.96 } : {}),
        ...(blur ? { filter: "blur(8px)" } : {}),
      }}
      whileInView={{
        opacity: 1,
        x: 0,
        y: 0,
        ...(scale ? { scale: 1 } : {}),
        ...(blur ? { filter: "blur(0px)" } : {}),
      }}
      viewport={VIEWPORT}
      transition={{ duration, ease: EASE.out, delay }}
    >
      {children}
    </motion.div>
  );
}

/**
 * Orchestrates children revealed in sequence. Children must be
 * `RevealItem`s — they take their timing from this parent's variants.
 */
export function RevealGroup({
  children,
  className,
  delay = 0,
  stagger = STAGGER.base,
  trigger = "inView",
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  stagger?: number;
  /** "mount" plays immediately — for above-the-fold groups, where an
   *  in-view trigger has already been satisfied before the user looks. */
  trigger?: "inView" | "mount";
}) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;

  const variants: Variants = {
    hidden: {},
    show: { transition: { delayChildren: delay, staggerChildren: stagger } },
  };

  return (
    <motion.div
      className={className}
      initial="hidden"
      {...(trigger === "mount"
        ? { animate: "show" }
        : { whileInView: "show", viewport: VIEWPORT })}
      variants={variants}
    >
      {children}
    </motion.div>
  );
}

/**
 * A single item inside a RevealGroup.
 *
 * Note there is no `useReducedMotion` bail-out here, unlike the old
 * StaggerItem: RevealGroup already renders a plain div in that case, so
 * these variants are never driven. Bailing out here too meant every item
 * re-checked a decision its parent had already made.
 */
export function RevealItem({
  children,
  className,
  direction = "up",
  distance = DISTANCE.sm,
  duration = DURATION.base,
}: {
  children: React.ReactNode;
  className?: string;
  direction?: Direction;
  distance?: number;
  duration?: number;
}) {
  return (
    <motion.div
      className={className}
      variants={{
        hidden: { opacity: 0, ...offset(direction, distance) },
        show: {
          opacity: 1,
          x: 0,
          y: 0,
          transition: { duration, ease: EASE.out },
        },
      }}
    >
      {children}
    </motion.div>
  );
}
