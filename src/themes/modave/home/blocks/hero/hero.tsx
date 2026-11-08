// src/features/Hero/hero.tsx (wherever your Hero wrapper lives)
import { HeroConfigV1 } from "@/config/types/pages/Hero/hero.types";
import { HeroOne } from "./hero-one";
import { HeroTwo } from "./hero-two";
import { HeroThree } from "./hero-three";

// V4 moved to src/themes/andrea/home/blocks/hero — built for Emilia
// Duncan's bridal/beauty storefront, now owned by the andrea theme.
export function Hero({
  hero,
  textAtBottomOnPhones = false,
}: {
  hero?: HeroConfigV1;
  /** Phones: the text sits at the foot of the photo, one size smaller,
   * with tighter spacing, so it doesn't cover the picture. From md up
   * nothing changes. Set by a theme (venam), not by the merchant. */
  textAtBottomOnPhones?: boolean;
}) {
  if (!hero || hero.enabled === false) return null;

  switch (hero.variant) {
    case "V1":
      return (
        <HeroOne config={hero} textAtBottomOnPhones={textAtBottomOnPhones} />
      );
    case "V2":
      return (
        <HeroTwo config={hero} textAtBottomOnPhones={textAtBottomOnPhones} />
      );
    case "V3":
      return (
        <HeroThree config={hero} textAtBottomOnPhones={textAtBottomOnPhones} />
      );
    default:
      return null;
  }
}
