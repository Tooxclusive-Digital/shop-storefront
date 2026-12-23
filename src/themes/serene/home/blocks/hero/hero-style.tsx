import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/shared/ui/button";
import type {
  HeroAlign,
  HeroCtaStyle,
  HeroHeadingSize,
  HeroTextSize,
} from "@/config/types/pages/Hero/hero.types";

/**
 * The hero's text sizes and button style, set by the merchant in the
 * customiser (hero.layout). Unset keeps each hero's own size and the
 * solid button, so a store that never touches them looks the same.
 */

const HEADING_SIZE: Record<HeroHeadingSize, string> = {
  sm: "text-2xl md:text-4xl",
  md: "text-3xl md:text-5xl",
  lg: "text-3xl md:text-6xl",
  xl: "text-4xl md:text-7xl",
};

const TEXT_SIZE: Record<HeroTextSize, string> = {
  sm: "text-sm md:text-base",
  md: "text-base md:text-xl",
  lg: "text-lg md:text-2xl",
};

// One step smaller on phones, same from md up: for a theme that keeps
// its hero text short and low on a phone (venam), clear of the photo.
const HEADING_SIZE_SMALL_PHONE: Record<HeroHeadingSize, string> = {
  sm: "text-xl md:text-4xl",
  md: "text-2xl md:text-5xl",
  lg: "text-2xl md:text-6xl",
  xl: "text-3xl md:text-7xl",
};

const TEXT_SIZE_SMALL_PHONE: Record<HeroTextSize, string> = {
  sm: "text-sm md:text-base",
  md: "text-sm md:text-xl",
  lg: "text-base md:text-2xl",
};

export const heroHeadingClass = (
  size: HeroHeadingSize | undefined,
  fallback: string,
  smallerOnPhones = false,
) =>
  (size && (smallerOnPhones ? HEADING_SIZE_SMALL_PHONE : HEADING_SIZE)[size]) ||
  fallback;

export const heroTextClass = (
  size: HeroTextSize | undefined,
  fallback: string,
  smallerOnPhones = false,
) =>
  (size && (smallerOnPhones ? TEXT_SIZE_SMALL_PHONE : TEXT_SIZE)[size]) ||
  fallback;

/**
 * Where the hero's text sits: left, centre or right, as the merchant
 * picks. A hero whose only content is a button (the photo carries the
 * wording) always puts it bottom-centre, clear of what's in the photo.
 */
export function heroAlignClasses(
  align: HeroAlign | undefined,
  buttonOnly: boolean,
  /** A slideshow's arrows and dots run along the bottom; the button
   * sits above them. */
  clearControls = false,
  /** On phones, put the text at the bottom of the photo. */
  bottomOnPhones = false,
) {
  if (buttonOnly) {
    return {
      container: clearControls
        ? "flex-col items-center justify-end pb-20 md:pb-24"
        : "flex-col items-center justify-end pb-12 md:pb-16",
      content: "justify-center items-center text-center",
    };
  }
  // On a phone the text can sit at the foot of the photo instead of over
  // its middle; from md up it's centred as before.
  const vertical = bottomOnPhones
    ? `justify-end md:justify-center ${clearControls ? "pb-20" : "pb-12"} md:pb-0`
    : "justify-center";
  if (align === "center") {
    return {
      container: "justify-center",
      content: `${vertical} items-center text-center`,
    };
  }
  if (align === "right") {
    return {
      container: "justify-end",
      content: `${vertical} items-end text-right`,
    };
  }
  return {
    container: "justify-start",
    content: `${vertical} items-start text-left`,
  };
}

/**
 * The hero's button: solid (the default), solid with an arrow, or an
 * outline with no fill, which sits lighter on a busy photo.
 */
export function HeroCta({
  cta,
  style = "solid",
}: {
  cta: { label: string; href: string };
  style?: HeroCtaStyle;
}) {
  if (style === "outline") {
    return (
      <Link href={cta.href}>
        <Button
          variant="outline"
          className="border-2 border-white bg-transparent text-white shadow-none hover:bg-white hover:text-foreground"
        >
          {cta.label}
        </Button>
      </Link>
    );
  }

  return (
    <Link href={cta.href} className="group">
      <Button>
        {cta.label}
        {style === "arrow" ? (
          <ArrowRight className="transition-transform group-hover:translate-x-0.5" />
        ) : null}
      </Button>
    </Link>
  );
}
