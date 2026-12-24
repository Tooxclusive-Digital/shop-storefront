import { after } from "next/server";
import {
  RESIZE_HEADER,
  isKeptPhoto,
  keptWidth,
  readyPhoto,
} from "@/shared/photos/photo-sizes";
import { askForPhotoSizes } from "@/shared/photos/ask-for-photo-sizes";

/**
 * A merchant's photo at one width, from the copies the backend keeps.
 *
 * src/proxy.ts sends /_next/image requests for our own photos here, so
 * <Image> is used as usual. A photo with no copies yet is resized on the
 * spot, as they all used to be, and the backend is asked to make them, so
 * it happens to one shopper once.
 *
 * Sent from the shop's own address rather than the CDN's: the page already
 * has that connection open, which from Nigeria is worth 0.2 to 0.8 s.
 */
export async function GET(req: Request) {
  const asked = new URL(req.url).searchParams;
  const src = asked.get("url");
  const width = keptWidth(Number(asked.get("w")) || 0);
  if (!isKeptPhoto(src)) return new Response(null, { status: 400 });

  if (/image\/(webp|\*)|\*\/\*/.test(req.headers.get("accept") ?? "*/*")) {
    // Kept on this server too until the next release. Only copies that
    // are there are: Next never stores a failed fetch.
    const ready = await fetch(readyPhoto(src, width), {
      cache: "force-cache",
      signal: AbortSignal.timeout(4_000),
    }).catch(() => null);
    if (ready?.ok) {
      return new Response(ready.body, {
        headers: {
          "Content-Type": "image/webp",
          "Cache-Control": "public, max-age=31536000, immutable",
          Vary: "Accept",
        },
      });
    }
  }

  const resizer = new URL(
    `http://localhost:${process.env.PORT || 3000}/_next/image`,
  );
  resizer.search = new URLSearchParams({
    url: src,
    w: String(width),
    q: "75",
  }).toString();
  const resized = await fetch(resizer, {
    headers: {
      [RESIZE_HEADER]: "1",
      accept: req.headers.get("accept") ?? "*/*",
    },
    cache: "no-store",
    signal: AbortSignal.timeout(20_000),
  });
  if (resized.ok) after(() => askForPhotoSizes(src));

  const headers = new Headers({ Vary: "Accept" });
  for (const name of ["content-type", "cache-control"]) {
    const value = resized.headers.get(name);
    if (value) headers.set(name, value);
  }
  return new Response(resized.body, { status: resized.status, headers });
}
