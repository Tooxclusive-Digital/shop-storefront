"use client";

import * as React from "react";
import { motion, useReducedMotion } from "framer-motion";

type Direction = "left" | "right" | "up" | "down" | "none";

export function RevealFromSide({
  children,
  direction = "up",
  delay = 0,
  distance = 24,
  className,
}: {
  children: React.ReactNode;
  direction?: Direction;
  delay?: number;
  distance?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  if (reduceMotion) return <div className={className}>{children}</div>;

  const initial: { opacity: number; x?: number; y?: number } = { opacity: 0 };

  switch (direction) {
    case "left":
      initial.x = -distance;
      break;
    case "right":
      initial.x = distance;
      break;
    case "up":
      initial.y = distance;
      break;
    case "down":
      initial.y = -distance;
      break;
    case "none":
    default:
      break;
  }

  return (
    <motion.div
      className={className}
      initial={initial}
      // amount: "some" (~any pixel visible) instead of a 0.25 fraction —
      // on mobile, a tall section (e.g. "Shop by Category"'s grid) can
      // need a long scroll before 25% of its height is on screen, so the
      // section sat fully transparent (opacity: 0) the whole time: a
      // real blank gap, and on some mobile browsers the observer never
      // fired at all, leaving it invisible for good. margin gives it a
      // head start so it's revealed just before entering the viewport.
      whileInView={{ opacity: 1, x: 0, y: 0 }}
      viewport={{ once: true, amount: "some", margin: "0px 0px -10% 0px" }}
      transition={{
        duration: 0.55,
        ease: "easeOut",
        delay,
      }}
    >
      {children}
    </motion.div>
  );
}
