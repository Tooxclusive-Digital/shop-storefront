import path from "path";
import type { NextConfig } from "next";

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
  images: {
    unoptimized: true,
    domains: [
      "cdn.shopify.com",
      "lsahome.co",
      "www.brooklinen.com",
      "lsahome.instawp.site",
      "d12c1lxe8klbdd.cloudfront.net",
      "centa-hr.s3.eu-west-3.amazonaws.com",
    ],
  },
};

export default nextConfig;
