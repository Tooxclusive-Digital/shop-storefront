import type { HeroConfigV1 } from "@/config/types/pages/Hero/hero.types";
import { realPicture } from "@/themes/adire/lib/names";

/**
 * The photos in a list that are really the shop's: new shops start from
 * settings that can carry grey placeholders, which are left out.
 */
export const realPhotos = <T extends { src?: string }>(items?: T[]): T[] =>
  (items ?? []).filter((i) => realPicture(i.src));

/**
 * Whether the booking themes draw this hero themselves. Both let it run up
 * behind the header, so the header asks too: over any other homepage it
 * needs a colour of its own.
 */
export const isBookingHero = (hero?: HeroConfigV1) =>
  !!hero &&
  hero.enabled !== false &&
  (hero.variant === "V2" || hero.variant === "V3");

type HeroWords = {
  eyebrow?: string;
  heading?: string;
  description?: string;
  cta?: { label: string; href: string };
};

export type HeroSlide = {
  image: {
    src: string;
    alt?: string;
    mobileSrc?: string;
  } | null;
  content: HeroWords;
};

/** Blank fields fall back to the hero's own words. */
const filled = (words?: HeroWords): HeroWords =>
  Object.fromEntries(
    Object.entries(words ?? {}).filter(([, v]) =>
      typeof v === "string" ? v.trim() : v,
    ),
  );

/** The hero's photos and words, from either shape the editor saves. Always
 * at least one, with no photo when the shop has none. */
export function heroSlides(hero: HeroConfigV1): HeroSlide[] {
  if (hero.variant === "V2") {
    return [
      {
        image: realPicture(hero.image?.src) ? hero.image : null,
        content: hero.content,
      },
    ];
  }
  if (hero.variant !== "V3") return [];
  const slides = (hero.slides ?? []).map((s) => ({
    image: realPicture(s.image?.src) ? s.image : null,
    content: { ...hero.content, ...filled(s.content) },
  }));
  const withPhotos = slides.filter((s) => s.image);
  if (withPhotos.length) return withPhotos;
  return slides.length
    ? slides.slice(0, 1)
    : [{ image: null, content: hero.content }];
}
