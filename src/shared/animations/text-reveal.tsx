"use client";

import * as React from "react";
import { motion, useReducedMotion, type Variants } from "framer-motion";
import { DURATION, EASE, STAGGER, VIEWPORT } from "./motion-tokens";

/**
 * Masked line-by-line text reveal — the signature move of editorial
 * commerce (Aesop, Everlane, Ssense). Each line sits inside a clipping
 * box and rises into it, so the text appears to be uncovered rather than
 * to fly in. That reads as typographic craft; a plain fade does not.
 *
 * Splits on words, not characters: per-character animation on a headline
 * is the single most common way this effect goes wrong — it looks like a
 * ransom note and destroys the line's typographic rhythm. Words also keep
 * the text selectable and legible to screen readers, since the full
 * string stays in the DOM in order.
 */
export function TextReveal({
  children,
  className,
  as: Tag = "span",
  delay = 0,
  duration = DURATION.slow,
  stagger = STAGGER.base,
  trigger = "inView",
}: {
  /** Plain text. Nested elements aren't supported — this splits a string. */
  children: string;
  className?: string;
  as?: "span" | "h1" | "h2" | "h3" | "h4" | "p" | "div";
  delay?: number;
  duration?: number;
  stagger?: number;
  /** "inView" waits for the element to scroll into view; "mount" plays
   *  immediately. Above-the-fold content — a hero headline — needs
   *  "mount", since it is already in view and a scroll trigger that has
   *  already been satisfied never fires again on a content swap. */
  trigger?: "inView" | "mount";
}) {
  const reduce = useReducedMotion();

  // children is typed string, but these strings come from storefront
  // config resolved at runtime, where a number or a missing value is a
  // shape TypeScript never sees. Splitting one threw inside a Server
  // Component render, which takes down the whole page rather than
  // degrading — so coerce, and render nothing when there is nothing.
  const text =
    typeof children === "string"
      ? children
      : typeof children === "number"
        ? String(children)
        : // Anything else (an object from a malformed config) has no
          // sensible text form — "[object Object]" on a headline is
          // worse than an absent headline.
          "";
  const words = React.useMemo(() => text.split(/(\s+)/), [text]);

  if (!text) return null;
  if (reduce) return <Tag className={className}>{text}</Tag>;

  const MotionTag = motion[Tag] as typeof motion.span;

  const container: Variants = {
    hidden: {},
    show: { transition: { delayChildren: delay, staggerChildren: stagger } },
  };

  const word: Variants = {
    // 110% rather than 100%: descenders (g, y, p) hang below the baseline
    // and would otherwise peek out from under the mask before the word moves.
    hidden: { y: "110%" },
    show: { y: "0%", transition: { duration, ease: EASE.out } },
  };

  return (
    <MotionTag
      className={className}
      initial="hidden"
      {...(trigger === "mount"
        ? { animate: "show" }
        : { whileInView: "show", viewport: VIEWPORT })}
      variants={container}
    >
      {/* The visible string for assistive tech and copy-paste; the split
          spans below are hidden from the a11y tree to avoid double-reading. */}
      <span className="sr-only">{text}</span>
      <span aria-hidden className="inline">
        {words.map((w, i) =>
          /\s/.test(w) ? (
            <span key={i}> </span>
          ) : (
            // overflow-hidden is the mask; inline-block lets it clip.
            // Bottom padding + matching negative margin give descenders
            // room inside the mask without adding visible line spacing.
            <span
              key={i}
              className="inline-block overflow-hidden pb-[0.12em] -mb-[0.12em] align-bottom"
            >
              <motion.span className="inline-block" variants={word}>
                {w}
              </motion.span>
            </span>
          ),
        )}
      </span>
    </MotionTag>
  );
}
