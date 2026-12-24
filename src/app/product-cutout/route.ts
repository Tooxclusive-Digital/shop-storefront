import sharp from "sharp";
import {
  fetchStoreImage,
  isStoreImage,
  requestHost,
} from "@/shared/server/store-images";

/**
 * A product's photo cut down to the product, for a drawing to scale: the
 * empty background around a basket would otherwise count as its width.
 *
 *   /product-cutout?src=<photo>&src=<photo>&ratio=1.45
 *
 * `ratio` is the product's width over its height, from its measurements.
 * The first photo whose product has nearly that shape is used: the others
 * show three baskets side by side, or one in a room. When none does there
 * is no picture (404) and the page draws a shape.
 */
export const dynamic = "force-dynamic";

const MAX_PHOTOS = 5;
const WIDTH = 720;
/** How far the shape may be from the measured one. A photo taken from an
 * angle, or with handles above the rim, is never exactly it. */
const CLOSE_ENOUGH = Math.log(1.5);
/** What counts as background, out of 255. */
const NEAR = 16;

type Cutout = { image: Buffer; ratio: number };

/** Null unless the product stands on a plain, light background. */
async function cutOut(body: Buffer): Promise<Cutout | null> {
  try {
    const photo = await sharp(body, { failOn: "none" })
      .rotate()
      .flatten({ background: "#ffffff" })
      .resize({ width: 1400, height: 1400, fit: "inside", withoutEnlargement: true })
      .toColourspace("srgb")
      .png()
      .toBuffer();

    // A small copy is enough to find the edges, and quick to walk.
    const { data, info } = await sharp(photo)
      .resize({ width: 200, height: 200, fit: "inside" })
      .greyscale()
      .raw()
      .toBuffer({ resolveWithObject: true });
    const { width: w, height: h, channels } = info;
    const at = (x: number, y: number) => data[(y * w + x) * channels];

    // The background is whatever fills the four corners.
    const corners = [at(1, 1), at(w - 2, 1), at(1, h - 2), at(w - 2, h - 2)];
    const paper = Math.min(...corners);
    if (paper < 225 || Math.max(...corners) - paper > NEAR) return null;

    let left = w;
    let right = -1;
    let top = h;
    let bottom = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (at(x, y) >= paper - NEAR) continue;
        if (x < left) left = x;
        if (x > right) right = x;
        if (y < top) top = y;
        if (y > bottom) bottom = y;
      }
    }
    if (right < left || bottom < top) return null;
    // Cut off by the edge of the photo: its width can't be told.
    if (left <= 0 || top <= 0 || right >= w - 1 || bottom >= h - 1) return null;

    const full = await sharp(photo).metadata();
    const scale = full.width / w;
    const box = {
      left: Math.max(0, Math.floor((left - 1) * scale)),
      top: Math.max(0, Math.floor((top - 1) * scale)),
    };
    const width = Math.min(full.width - box.left, Math.ceil((right - left + 3) * scale));
    const height = Math.min(full.height - box.top, Math.ceil((bottom - top + 3) * scale));

    // An off-white background is lifted to white, which the page then
    // lets its own colour through.
    const image = await sharp(photo)
      .extract({ ...box, width, height })
      .linear(255 / (paper - 4), 0)
      .resize({ width: WIDTH, withoutEnlargement: true })
      .webp({ quality: 82 })
      .toBuffer();
    return { image, ratio: width / height };
  } catch {
    return null;
  }
}

/** Cut once per server: not for every visitor, nor every shape asked for. */
const done = new Map<string, Promise<Cutout | null>>();
const MAX_KEPT = 200;

function cutoutOf(src: URL) {
  const kept = done.get(src.href);
  if (kept) return kept;
  const job = fetchStoreImage(src).then((body) => {
    if (body) return cutOut(body);
    // It didn't load this time, which says nothing about the next.
    done.delete(src.href);
    return null;
  });
  done.set(src.href, job);
  if (done.size > MAX_KEPT) done.delete(done.keys().next().value!);
  return job;
}

async function firstCutout(sources: URL[], ratio: number) {
  for (const src of sources) {
    const cut = await cutoutOf(src);
    if (cut && Math.abs(Math.log(cut.ratio / ratio)) < CLOSE_ENOUGH) {
      return cut.image;
    }
  }
  return null;
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const storeHost = requestHost(req);
  const ratio = Number(url.searchParams.get("ratio"));

  const sources = url.searchParams
    .getAll("src")
    .slice(0, MAX_PHOTOS)
    .flatMap((raw) => {
      try {
        const src = new URL(raw, url);
        return isStoreImage(src, storeHost) ? [src] : [];
      } catch {
        return [];
      }
    });
  if (!sources.length || !(ratio > 0.05 && ratio < 20)) {
    return new Response(null, { status: 404 });
  }

  const image = await firstCutout(sources, ratio);

  // No photo that fits is an answer too, kept for less long: the shop may
  // add one.
  if (!image) {
    return new Response(null, {
      status: 404,
      headers: { "Cache-Control": "public, max-age=3600, s-maxage=3600" },
    });
  }
  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/webp",
      "Cache-Control":
        "public, max-age=604800, s-maxage=2592000, stale-while-revalidate=604800",
    },
  });
}
