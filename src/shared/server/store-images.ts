import "server-only";

/**
 * Pictures the server may fetch itself, to turn into something else: our
 * storage and its CDN, the places merchants' photos were imported from,
 * and the store's own domain. Nothing else, so a route that takes a
 * picture's address can't be used to fetch any address there is.
 */
const IMAGE_HOSTS = [
  /^(centa-hr|salescenta)\.s3(\.[a-z0-9-]+)?\.amazonaws\.com$/,
  // The CDN, under our own name and its CloudFront one.
  /^cdn\.salescenta\.com$/,
  /^d12c1lxe8klbdd\.cloudfront\.net$/,
  /^cdn\.shopify\.com$/,
  // Stock photos, which a store can show anywhere else on its site.
  /^images\.unsplash\.com$/,
];
const MAX_BYTES = 15 * 1024 * 1024;

export function requestHost(req: Request) {
  return (
    req.headers.get("x-forwarded-host")?.split(",")[0].trim() ??
    req.headers.get("host")
  );
}

export function isStoreImage(src: URL, storeHost: string | null) {
  if (src.protocol !== "https:" && src.protocol !== "http:") return false;
  if (storeHost && src.host === storeHost) return true;
  return IMAGE_HOSTS.some((re) => re.test(src.hostname));
}

export async function fetchStoreImage(src: URL): Promise<Buffer | null> {
  try {
    const res = await fetch(src, { signal: AbortSignal.timeout(8000) });
    if (!res.ok || !res.headers.get("content-type")?.startsWith("image/")) {
      return null;
    }
    const body = Buffer.from(await res.arrayBuffer());
    return body.length > MAX_BYTES ? null : body;
  } catch {
    return null;
  }
}
