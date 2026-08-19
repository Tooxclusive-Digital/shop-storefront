/**
 * The shared motion system.
 *
 * Prefer these over hand-rolled `motion.div`s so timing stays consistent
 * across themes — the tokens in `motion-tokens` are the single source of
 * truth for duration and easing.
 *
 * Every primitive here honours `prefers-reduced-motion` by rendering a
 * static equivalent, so callers never need to check it themselves.
 */

export { EASE, DURATION, STAGGER, DISTANCE, VIEWPORT, CSS_EASE } from "./motion-tokens";

export { ScrollReveal, RevealGroup, RevealItem } from "./scroll-reveal";
export { TextReveal } from "./text-reveal";
export { ParallaxImage, KenBurns, ImageUnveil } from "./parallax-image";
export { Magnetic } from "./magnetic";
export { Marquee } from "./marquee";
export { CountUp } from "./count-up";
export { SlideProgress, SlideRingButton } from "./slide-progress";
export type { SlideProgressItem } from "./slide-progress";

// Retained for the existing About / Blog / Account / modave callers.
// New work should use ScrollReveal and RevealGroup instead.
export { SectionReveal } from "./section-reveal";
export { RevealFromSide } from "./reveal-from-side";
export { Stagger, StaggerItem } from "./stagger";
