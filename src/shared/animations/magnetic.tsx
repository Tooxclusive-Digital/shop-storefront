"use client";

import * as React from "react";
import { motion, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import { useHasHover } from "@/shared/hooks/use-has-hover";

/**
 * Element that leans toward the cursor as it approaches — the "magnetic"
 * button. Signals interactivity before the click and makes a CTA feel
 * physically responsive.
 *
 * Pointer-driven, so it's gated behind an actual hover-capable device:
 * on touch this is dead weight and would attach listeners for nothing.
 */
export function Magnetic({
  children,
  className,
  strength = 0.35,
  radius = 120,
}: {
  children: React.ReactNode;
  className?: string;
  /** How far it follows, as a fraction of cursor offset. Past ~0.5 the
   *  element detaches from its own hit area and feels broken. */
  strength?: number;
  /** Px beyond the element's bounds where the pull starts. */
  radius?: number;
}) {
  const reduce = useReducedMotion();
  const hasHover = useHasHover();
  const ref = React.useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Low stiffness / high damping: it should glide back, never spring.
  const spring = { stiffness: 150, damping: 18, mass: 0.6 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);

  const handleMove = React.useCallback(
    (e: React.PointerEvent) => {
      const el = ref.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = e.clientX - cx;
      const dy = e.clientY - cy;

      // Falls off with distance so the pull eases in near the edge of
      // the radius instead of snapping on at full strength.
      const dist = Math.hypot(dx, dy);
      const max = Math.max(rect.width, rect.height) / 2 + radius;
      const falloff = Math.max(0, 1 - dist / max);

      x.set(dx * strength * falloff);
      y.set(dy * strength * falloff);
    },
    [radius, strength, x, y],
  );

  const reset = React.useCallback(() => {
    x.set(0);
    y.set(0);
  }, [x, y]);

  if (reduce || !hasHover) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      className={className}
      style={{ x: sx, y: sy }}
      onPointerMove={handleMove}
      onPointerLeave={reset}
      // Without this a drag that ends off-element leaves it stuck offset.
      onPointerCancel={reset}
    >
      {children}
    </motion.div>
  );
}
