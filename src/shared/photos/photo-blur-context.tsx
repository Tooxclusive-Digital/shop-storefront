"use client";

import { createContext, useContext } from "react";
import type { PhotoBlurs } from "./photo-blurs";

const Blurs = createContext<PhotoBlurs>({});

/** Gives a page's galleries the blurs that came inside it. */
export function PhotoBlurProvider({
  blurs,
  children,
}: {
  blurs: PhotoBlurs;
  children: React.ReactNode;
}) {
  return <Blurs.Provider value={blurs}>{children}</Blurs.Provider>;
}

/**
 * What to spread on an <Image> that fills its box, so its blur shows from
 * the first moment. Nothing for a photo with no blur.
 */
export function usePhotoBlur() {
  const blurs = useContext(Blurs);
  return (src: string) =>
    blurs[src]
      ? { placeholder: "blur" as const, blurDataURL: blurs[src] }
      : undefined;
}
