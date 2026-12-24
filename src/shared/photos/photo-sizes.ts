/**
 * The ready-made copies of a merchant's photos.
 *
 * The backend makes them once, when a photo is uploaded, and keeps them in
 * storage beside the original:
 *
 *   …/products/a.webp                    the upload
 *   …/products/a.webp.sizes/1200.webp    1200px wide
 *   …/products/a.webp.sizes/blur.webp    a blur for inside the page
 *
 * Resizing on request took up to 2.5 s for the first shopper, and every
 * release lost the results. The backend uses the same names and widths
 * (shop-backend, src/infrastructure/photo-sizes/photo-sizes.ts): change
 * both together.
 */
export const PHOTO_WIDTHS = [128, 256, 384, 640, 828, 1200, 1920, 2560];

/** The storage's own addresses, old and new. They all lead to one bucket. */
const OUR_HOSTS = new Set([
  "cdn.salescenta.com",
  "d12c1lxe8klbdd.cloudfront.net",
  "centa-hr.s3.eu-west-3.amazonaws.com",
  "centa-hr.s3.amazonaws.com",
]);

const PHOTO = /\.(jpe?g|jfif|png|webp|avif)$/i;

/** Where the copies are read from. Set PHOTO_STORAGE_URL only locally. */
const storage = () =>
  (process.env.PHOTO_STORAGE_URL ?? "https://cdn.salescenta.com").replace(
    /\/+$/,
    "",
  );

/** The smallest width we keep that is wide enough. */
export function keptWidth(asked: number): number {
  return (
    PHOTO_WIDTHS.find((width) => width >= asked) ??
    PHOTO_WIDTHS[PHOTO_WIDTHS.length - 1]
  );
}

/** Whether a picture is a photo in our storage, which has ready copies. */
export function isKeptPhoto(src: string | null | undefined): src is string {
  if (!src) return false;
  try {
    const { protocol, hostname, pathname } = new URL(src);
    return (
      protocol === "https:" && OUR_HOSTS.has(hostname) && PHOTO.test(pathname)
    );
  } catch {
    return false;
  }
}

/** The address of a photo's ready copy. Only for photos of ours. */
export const readyPhoto = (src: string, size: number | "blur") =>
  `${storage()}${new URL(src).pathname}.sizes/${size}.webp`;

/** On the photo route's own request to the resizer, so it isn't sent back. */
export const RESIZE_HEADER = "x-resize-photo";
