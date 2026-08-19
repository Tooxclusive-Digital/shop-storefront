"use client";

import * as React from "react";
import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";

/**
 * Number that counts up when scrolled into view — for stat blocks
 * ("12,000 homes furnished", "40 years"). The count makes the figure feel
 * earned rather than asserted.
 *
 * Driven by a spring rather than a linear tween so it decelerates into
 * the final value instead of stopping dead on it.
 */
export function CountUp({
  to,
  from = 0,
  className,
  duration = 2,
  decimals = 0,
  prefix = "",
  suffix = "",
  /** Thousands separators etc. Defaults to the user's locale. */
  locale,
}: {
  to: number;
  from?: number;
  className?: string;
  duration?: number;
  decimals?: number;
  prefix?: string;
  suffix?: string;
  locale?: string;
}) {
  const reduce = useReducedMotion();
  const ref = React.useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  const format = React.useCallback(
    (v: number) =>
      v.toLocaleString(locale, {
        minimumFractionDigits: decimals,
        maximumFractionDigits: decimals,
      }),
    [decimals, locale],
  );

  const value = useMotionValue(from);
  // Derived from the requested duration so callers tune one number.
  const spring = useSpring(value, {
    duration: duration * 1000,
    bounce: 0,
  });
  const text = useTransform(spring, (v) => `${prefix}${format(v)}${suffix}`);

  React.useEffect(() => {
    if (inView && !reduce) value.set(to);
  }, [inView, reduce, to, value]);

  // The final value is always in the DOM for assistive tech and for the
  // no-JS / reduced-motion case; the animated span is decorative.
  if (reduce) {
    return (
      <span className={className}>{`${prefix}${format(to)}${suffix}`}</span>
    );
  }

  return (
    <span ref={ref} className={className}>
      <span className="sr-only">{`${prefix}${format(to)}${suffix}`}</span>
      {/* tabular-nums stops the width jittering as digits change. */}
      <motion.span aria-hidden className="tabular-nums">
        {text}
      </motion.span>
    </span>
  );
}
