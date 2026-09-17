/* eslint-disable @typescript-eslint/no-explicit-any */
import type { Metadata } from "next";
import type { SeoConfigV1 } from "@/config/types/seo.types";
import { getRequestBaseUrl } from "./get-request-base-url";

// ✅ Resolve relative URLs against the canonical base
function resolveUrl(
  url: string | undefined | null,
  base: string | undefined | null,
): string | undefined {
  if (!url) return undefined;
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (base)
    return `${base.replace(/\/$/, "")}${url.startsWith("/") ? "" : "/"}${url}`;
  return url; // leave as-is if no base (will likely not work for crawlers but better than crashing)
}

export async function buildMetadata({
  globalSeo,
  pageSeo,
}: {
  globalSeo?: SeoConfigV1;
  pageSeo?: SeoConfigV1;
}): Promise<Metadata> {
  const seo = { ...globalSeo, ...(pageSeo ?? {}) };

  const siteName = seo.siteName ?? globalSeo?.siteName;

  const title =
    seo.title && siteName
      ? seo.title.includes(siteName)
        ? seo.title
        : `${seo.title} | ${siteName}`
      : (seo.title ?? siteName);

  // The host this request actually arrived on, preferred over the
  // configured canonicalBaseUrl.
  //
  // A crawler will not resolve a relative og:image — it needs an
  // absolute URL — so the base here decides whether a shared link shows
  // the store's favicon or a generic default. canonicalBaseUrl is a
  // hardcoded per-store value, which is right for a custom domain and
  // wrong for every wildcard subdomain: those have no config entry of
  // their own, so they inherit whatever the fallback preset says (both
  // default.json and venam.json say "https://example.com") or nothing
  // at all. Either way the crawler is pointed somewhere that is not the
  // store, which is why the browser shows the right favicon and a
  // WhatsApp preview does not.
  //
  // Resolved here rather than passed in by each page: buildMetadata has
  // 33 call sites, and a page that forgot to thread it would silently
  // keep the bug.
  const requestBaseUrl = await getRequestBaseUrl();
  const base =
    requestBaseUrl || seo.canonicalBaseUrl || globalSeo?.canonicalBaseUrl;

  // ✅ Favicon always from globalSeo — page SEO never has a favicon
  const faviconSource = globalSeo?.favicon ?? seo.favicon;

  const icon: any[] = [];

  if (faviconSource?.svg)
    icon.push({
      url: resolveUrl(faviconSource.svg, base)!,
      type: "image/svg+xml",
    });
  if (faviconSource?.png)
    icon.push({
      url: resolveUrl(faviconSource.png, base)!,
      type: "image/png",
    });
  if (faviconSource?.ico)
    icon.push({
      url: resolveUrl(faviconSource.ico, base)!,
    });

  const icons: Metadata["icons"] = faviconSource
    ? {
        icon: icon.length ? icon : undefined,
        apple: faviconSource.appleTouch
          ? [{ url: resolveUrl(faviconSource.appleTouch, base)! }]
          : undefined,
      }
    : undefined;

  // ✅ OG image: page-level first, fallback to global, then to the store's
  // favicon — merchants can't set a dedicated share image yet, so without
  // this Facebook/Twitter/WhatsApp previews show a generic default icon
  // instead of anything store-branded.
  const ogImageRaw = seo.ogImage ?? globalSeo?.ogImage ?? null;
  const faviconFallbackUrl = resolveUrl(
    faviconSource?.png ?? faviconSource?.appleTouch ?? faviconSource?.svg,
    base,
  );
  const ogImageUrl = ogImageRaw
    ? resolveUrl(ogImageRaw.url, base)
    : (faviconFallbackUrl ?? null);

  return {
    metadataBase: base ? new URL(base) : undefined,
    title,
    description: seo.description,
    keywords: seo.keywords,
    robots: seo.noindex ? { index: false, follow: false } : undefined,
    icons,

    openGraph: {
      title,
      description: seo.description ?? globalSeo?.description,
      siteName,
      ...(ogImageUrl
        ? {
            images: [
              {
                url: ogImageUrl,
                alt: ogImageRaw?.alt ?? title,
                ...(ogImageRaw
                  ? { width: ogImageRaw.width ?? 1200, height: ogImageRaw.height ?? 630 }
                  : {}), // favicon fallback: let the platform infer actual (usually square) dimensions
              },
            ],
          }
        : {}),
    },

    // ✅ Twitter/X — WhatsApp on iOS reads this too
    twitter: {
      card: ogImageUrl ? "summary_large_image" : "summary",
      title,
      description: seo.description ?? globalSeo?.description,
      ...(ogImageUrl ? { images: [ogImageUrl] } : {}),
    },
  };
}
