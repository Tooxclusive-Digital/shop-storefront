/**
 * The theme's motion vocabulary. Every animation primitive in this folder
 * pulls its timing and easing from here, so "make the site feel calmer"
 * is one edit rather than thirty.
 *
 * The premium-retail feel comes from restraint: nothing bounces, nothing
 * overshoots, and everything decelerates. Motion should read as weight
 * and material, not as a UI showing off.
 */

/** Cubic-beziers, all decelerating. No back-out / anticipatory curves —
 *  overshoot reads as "playful", which fights the editorial tone. */
export const EASE = {
  /** Default for entrances. Long, soft tail — content settles rather than lands. */
  out: [0.22, 1, 0.36, 1],
  /** Symmetric; for things that move between two states (drawers, accordions). */
  inOut: [0.65, 0, 0.35, 1],
  /** Very long tail, for large surfaces (hero art, full-bleed imagery). */
  glide: [0.16, 1, 0.3, 1],
  /** Crisp and short, for direct manipulation feedback (taps, hovers). */
  snap: [0.4, 0, 0.2, 1],
} as const;

/** Seconds. Framer-motion speaks seconds; the CSS mirror below is ms. */
export const DURATION = {
  /** Hover/tap feedback — must feel instant. */
  fast: 0.25,
  /** The workhorse: most reveals and transitions. */
  base: 0.6,
  /** Deliberate, for larger or more important elements. */
  slow: 0.9,
  /** Hero-scale imagery and full-section crossfades. */
  editorial: 1.2,
} as const;

/** Stagger rhythm between siblings, in seconds. Tight enough to read as
 *  one gesture, loose enough that the order is legible. */
export const STAGGER = {
  tight: 0.05,
  base: 0.08,
  loose: 0.14,
} as const;

/** Travel distances in px. Small on purpose — long slides look cheap at
 *  scale, and cause layout shift on mobile. */
export const DISTANCE = {
  sm: 12,
  base: 20,
  lg: 32,
} as const;

/**
 * Shared viewport config for scroll-triggered reveals.
 *
 * `amount: "some"` rather than a fraction, deliberately: a tall section
 * on a narrow screen may never get 25% of its height on screen at once,
 * which previously left those sections stuck at opacity 0 — a permanent
 * blank gap. The negative bottom margin starts the animation just before
 * the element enters the viewport so it's already settling on arrival.
 */
export const VIEWPORT = {
  once: true,
  amount: "some",
  margin: "0px 0px -10% 0px",
} as const;

/** Same curves as EASE, for CSS `transition-timing-function`. Keeps
 *  Tailwind-styled hovers in sync with the JS-driven motion. */
export const CSS_EASE = {
  out: "cubic-bezier(0.22, 1, 0.36, 1)",
  inOut: "cubic-bezier(0.65, 0, 0.35, 1)",
  glide: "cubic-bezier(0.16, 1, 0.3, 1)",
  snap: "cubic-bezier(0.4, 0, 0.2, 1)",
} as const;
