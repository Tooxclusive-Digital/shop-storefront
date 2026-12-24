import "server-only";
import type { Product } from "@/features/Products/types/products";
import { isColourOption } from "@/features/Products/lib/variant-options";
import { isKeptPhoto, readyPhoto } from "./photo-sizes";

/** Enough for each colour's first photo, without filling out the page. */
const MOST = 16;

/** Each photo's blur as text to go inside the page, by the photo's src. */
export type PhotoBlurs = Record<string, string>;

/**
 * Blurs for the photos a product page may open on: its first, and the
 * first of each colour, since the page can open on any colour. A photo
 * with no blur yet, or one slow to arrive, is left out: it's never worth
 * holding the page for.
 */
export async function productBlurs(product: Product): Promise<PhotoBlurs> {
  const colours = product.attributes?.find((a) => isColourOption(a.name));
  const photos = [
    product.images?.[0]?.src,
    ...(colours?.optionImages ?? []).map((o) => o.images?.[0]?.src),
    ...(product.variations ?? []).map((v) => v.image?.src),
  ].filter(isKeptPhoto);

  const found = await Promise.all(
    [...new Set(photos)].slice(0, MOST).map(async (src) => {
      try {
        const res = await fetch(readyPhoto(src, "blur"), {
          cache: "force-cache",
          signal: AbortSignal.timeout(400),
        });
        if (!res.ok) return null;
        const body = Buffer.from(await res.arrayBuffer()).toString("base64");
        return [src, `data:image/webp;base64,${body}`] as const;
      } catch {
        return null;
      }
    }),
  );
  return Object.fromEntries(found.filter((entry) => entry !== null));
}
