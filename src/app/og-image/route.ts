import sharp, { type Sharp } from "sharp";
import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";
import {
  fetchStoreImage,
  isStoreImage,
  requestHost,
} from "@/shared/server/store-images";

/**
 * The share image (og:image) for a link to this store, as a JPEG.
 *
 * WhatsApp doesn't reliably preview WebP (every product and media image is
 * WebP) and skips an image that fails to load. When it gets no usable
 * og:image it falls back to the page's icon, which is how a merchant's link
 * came to show the SalesCenta logo. So every og:image is served through
 * here: the source converted to a JPEG of at most 1200px, and the store's
 * logo instead whenever the source can't be loaded.
 *
 * Only our image hosts and the store's own domain are fetched (see
 * shared/server/store-images), so this can't be used to proxy arbitrary URLs.
 */
export const dynamic = "force-dynamic";

const jpeg = (img: Sharp) =>
  img.jpeg({ quality: 82, mozjpeg: true }).toBuffer();

/** A photo keeps its shape, at most 1200px, on white if transparent. */
async function photoCard(body: Buffer): Promise<Buffer | null> {
  try {
    return await jpeg(
      sharp(body, { failOn: "none" })
        .rotate()
        .resize({
          width: 1200,
          height: 1200,
          fit: "inside",
          withoutEnlargement: true,
        })
        .flatten({ background: "#ffffff" }),
    );
  } catch {
    return null;
  }
}

/**
 * A logo centred on a 1200x630 card: on its own a wordmark is a thin strip
 * that previews crop badly. Light logos (white, for dark headers) get a
 * dark card, or they'd vanish on white.
 */
async function logoCard(body: Buffer): Promise<Buffer | null> {
  try {
    const logo = await sharp(body, { failOn: "none" })
      .rotate()
      .resize({ width: 840, height: 380, fit: "inside" })
      .ensureAlpha()
      .png()
      .toBuffer();
    const { data, info } = await sharp(logo)
      .resize({ width: 120, fit: "inside" })
      .raw()
      .toBuffer({ resolveWithObject: true });
    let sum = 0;
    let weight = 0;
    for (let i = 0; i < data.length; i += info.channels) {
      const a = data[i + 3] / 255;
      sum +=
        a * (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]);
      weight += a;
    }
    const light = weight > 0 && sum / weight > 200;
    return await jpeg(
      sharp({
        create: {
          width: 1200,
          height: 630,
          channels: 3,
          background: light ? "#1c1c1c" : "#ffffff",
        },
      }).composite([{ input: logo, gravity: "centre" }]),
    );
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const storeHost = requestHost(req);

  const config = await getStorefrontConfig();
  const logo = config.theme?.assets?.logoUrl
    ? new URL(config.theme.assets.logoUrl, url)
    : null;
  const logoAllowed = !!logo && isStoreImage(logo, storeHost);

  let image: Buffer | null = null;
  const raw = url.searchParams.get("src");
  if (raw) {
    try {
      const src = new URL(raw, url);
      if (isStoreImage(src, storeHost)) {
        const body = await fetchStoreImage(src);
        if (body) {
          image =
            logo && src.href === logo.href
              ? await logoCard(body)
              : await photoCard(body);
        }
      }
    } catch {
      image = null;
    }
  }

  // The source didn't load (or wasn't one of ours): the store's logo.
  if (!image && logo && logoAllowed) {
    const body = await fetchStoreImage(logo);
    if (body) image = await logoCard(body);
  }

  if (!image) return new Response(null, { status: 404 });

  return new Response(new Uint8Array(image), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control":
        "public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400",
    },
  });
}
