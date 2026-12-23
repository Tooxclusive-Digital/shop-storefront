import {
  SHARE_PAGE_HEADER,
  SHARE_PATH_HEADER,
  isSharedPage,
  withoutHeadStyles,
} from "@/shared/seo/link-preview";

/**
 * A page of the store, as link previews need it.
 *
 * WhatsApp reads only the first 300 KB of a page, and wants the title and
 * share image in there. The styling is inside the page (inlineCss in
 * next.config.ts) and comes before them, so once it grew past that, every
 * shared link lost its picture. src/proxy.ts sends the apps that make
 * previews here, and this gives them the same page without the styling,
 * which they never use. Shoppers and search engines get the page as it is.
 */
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const path = req.headers.get(SHARE_PATH_HEADER);
  if (!path || !isSharedPage(path)) return new Response(null, { status: 404 });

  const headers = new Headers(req.headers);
  const host = headers.get("x-forwarded-host") ?? headers.get("host");
  for (const name of [
    "host",
    "connection",
    "content-length",
    "transfer-encoding",
    "accept-encoding",
    "cookie",
    SHARE_PATH_HEADER,
  ])
    headers.delete(name);
  if (host) headers.set("x-forwarded-host", host);
  headers.set(SHARE_PAGE_HEADER, "1");

  const self = `http://localhost:${process.env.PORT || 3000}`;
  const page = await fetch(new URL(path, self), {
    headers,
    redirect: "manual",
    cache: "no-store",
    signal: AbortSignal.timeout(15_000),
  });

  const answer = new Headers({
    "Content-Type": page.headers.get("content-type") ?? "text/html",
    "Cache-Control": "private, no-store",
  });
  // A page that has moved: the new address on the store, not on this server.
  const moved = page.headers.get("location");
  if (moved) answer.set("Location", moved.replace(self, ""));

  return new Response(withoutHeadStyles(await page.text()), {
    status: page.status,
    headers: answer,
  });
}
