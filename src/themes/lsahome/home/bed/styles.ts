import type { CSSProperties } from "react";

/**
 * What the brand guide adds to the theme's own colours: isabelline behind
 * a section and tumbleweed for the tape, the shelf and small marks. The
 * page margin grows on very wide screens so lines never get too long.
 */
export const bedVars = {
  "--sand": "oklch(0.966 0.004 56.4)",
  "--tape": "#D0AE9C",
  "--shelf": "#BF9883",
  "--pad": "max(clamp(20px, 4.45vw, 72px), calc((100vw - 1600px) / 2))",
} as CSSProperties;

export const h2 =
  "font-heading text-[34px] leading-none font-semibold tracking-[-0.015em] text-balance lining-nums md:text-[clamp(38px,4.1vw,64px)]";

export const h3 =
  "font-heading text-[25px] leading-[1.08] font-semibold tracking-[-0.005em] lining-nums md:text-[clamp(25px,2.1vw,32px)]";

export const button =
  "inline-flex min-h-14 cursor-pointer items-center justify-center rounded-xs bg-primary px-7 text-center font-semibold text-primary-foreground transition-colors hover:bg-secondary disabled:cursor-not-allowed disabled:opacity-50 max-md:w-full";

export const textLink =
  "inline-flex min-h-11 items-center font-semibold underline decoration-1 underline-offset-[5px] hover:decoration-2";

/** Products side by side: four, or two on a phone. */
export const productGrid =
  "grid grid-cols-2 gap-x-3 gap-y-6.5 md:grid-cols-4 md:gap-x-[clamp(12px,1.5vw,22px)] md:gap-y-[clamp(30px,3vw,44px)]";
