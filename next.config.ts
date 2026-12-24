import path from "path";
import type { NextConfig } from "next";
import { PHOTO_WIDTHS } from "./src/shared/photos/photo-sizes";

const nextConfig: NextConfig = {
  /* config options here */
  // The Dockerfile builds with NEXT_OUTPUT=standalone: a self-contained
  // server.js with only the dependencies it uses, for a small image.
  // Everywhere else (Railway, CI, local) keeps the default build that
  // `next start` serves.
  output: process.env.NEXT_OUTPUT === "standalone" ? "standalone" : undefined,
  // Pins the real project root explicitly. Without this, Turbopack walks
  // up from this directory looking for lockfiles to infer a monorepo
  // root — a stray, unrelated package-lock.json directly in the user's
  // home directory (leftover from an old global install, nothing to do
  // with this project) got picked up, expanding the dev server's file
  // watcher to the entire home folder. That's expensive on its own
  // (watching hundreds of thousands of unrelated files) and meant any
  // background write anywhere under the home directory could trigger an
  // unnecessary rebuild — the actual cause of the dev server pegging the
  // CPU and "recompiling for no reason" after a page load.
  turbopack: {
    root: path.join(__dirname),
  },
  experimental: {
    // The CSS goes inside the HTML instead of three <link>s the browser
    // must download before it can draw anything (Lighthouse on LSA home:
    // "render-blocking requests", ~630 ms). The cost is ~33 KB gzipped
    // more on each full page load, since one stylesheet holds every
    // theme's styles; moving between pages in the app is unaffected.
    // Link previews get the page without it (src/app/api/share-page).
    inlineCss: true,
  },
  // Next resizes photos to the size they're shown, so a card or
  // thumbnail is ~20-100 KB instead of the original (LSA's are ~600 KB
  // median, up to 3.7 MB). It was off ("unoptimized") from Dec 2025.
  // Only these hosts are resized; any other host's image comes back
  // broken in production (and throws in dev), so add a host here before
  // using it. SVGs are always served as they are.
  images: {
    // The widths the backend keeps ready for every photo uploaded to us
    // (src/app/api/photo). Pictures from other hosts are resized here, the
    // first time someone asks. src/proxy.ts still answers addresses that
    // name other widths, from open tabs and search engines.
    deviceSizes: PHOTO_WIDTHS.filter((width) => width >= 640),
    imageSizes: PHOTO_WIDTHS.filter((width) => width < 640),
    // A month, here and in the shopper's browser, not 4 hours. An upload
    // always gets a new address, so a changed photo shows at once; give a
    // picture in public/ a new name when changing it.
    minimumCacheTTL: 60 * 60 * 24 * 30,
    remotePatterns: [
      // Our storage: both S3 hostname forms, and the CDN in front.
      { protocol: "https", hostname: "centa-hr.s3.eu-west-3.amazonaws.com" },
      { protocol: "https", hostname: "centa-hr.s3.amazonaws.com" },
      { protocol: "https", hostname: "cdn.salescenta.com" },
      { protocol: "https", hostname: "d12c1lxe8klbdd.cloudfront.net" },
      // Theme demo photos.
      { protocol: "https", hostname: "images.unsplash.com" },
      // Our demo shop's logo, served from this app's own /images/demo.
      {
        protocol: "https",
        hostname: "demo.salescenta.com",
        pathname: "/images/demo/**",
      },
      // Imported from merchants' old sites, and merchants' own domains.
      { protocol: "https", hostname: "cdn.shopify.com" },
      { protocol: "https", hostname: "lsahome.co" },
      { protocol: "https", hostname: "greysteed.com" },
      { protocol: "https", hostname: "www.brooklinen.com" },
      { protocol: "https", hostname: "lsahome.instawp.site" },
    ],
  },
};

export default nextConfig;
