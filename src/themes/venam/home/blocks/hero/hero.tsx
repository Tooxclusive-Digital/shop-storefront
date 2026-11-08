import type { ComponentProps } from "react";
import { Hero as ModaveHero } from "@/themes/modave/home/blocks/hero/hero";

/**
 * Modave's hero, with the text at the foot of the photo on phones, one
 * size smaller, so it doesn't cover the picture. Desktop is unchanged.
 */
export function Hero(props: ComponentProps<typeof ModaveHero>) {
  return <ModaveHero {...props} textAtBottomOnPhones />;
}
