import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  SHARE_PAGE_HEADER,
  SHARE_PATH_HEADER,
  isLinkPreview,
  isSharedPage,
} from "@/shared/seo/link-preview";
import {
  RESIZE_HEADER,
  isKeptPhoto,
  keptWidth,
} from "@/shared/photos/photo-sizes";

/**
 * Root layout (a server component) has no access to the request's query
 * string, only headers — so the draft-preview token (?preview_token=...)
 * is forwarded here as a request header the layout's server-side fetch can
 * read, the same way the store host is already resolved via headers.
 *
 * Apps drawing a link preview (WhatsApp, Facebook, X) get the page through
 * /api/share-page, which leaves out the styling they'd have to read past.
 *
 * Pictures come here on their way to Next's resizer (see picture below).
 */
export default function proxy(request: NextRequest) {
  if (request.nextUrl.pathname === "/_next/image") return picture(request);

  const path = request.nextUrl.pathname + request.nextUrl.search;
  if (
    request.method === "GET" &&
    isLinkPreview(request.headers.get("user-agent")) &&
    !request.headers.has(SHARE_PAGE_HEADER) &&
    isSharedPage(path)
  ) {
    const headers = new Headers(request.headers);
    headers.set(SHARE_PATH_HEADER, path);
    return NextResponse.rewrite(new URL("/api/share-page", request.url), {
      request: { headers },
    });
  }

  const previewToken = request.nextUrl.searchParams.get("preview_token");
  if (!previewToken) return NextResponse.next();

  const headers = new Headers(request.headers);
  headers.set("x-preview-token", previewToken);
  return NextResponse.next({ request: { headers } });
}

/**
 * A merchant's photo goes to /api/photo, which has it ready. Anything else
 * goes on to Next's resizer, at a width it still makes: open tabs and
 * search engines hold addresses with older ones.
 */
function picture(request: NextRequest) {
  if (request.headers.has(RESIZE_HEADER)) return NextResponse.next();
  const image = request.nextUrl.clone();
  const asked = Number(image.searchParams.get("w"));
  if (isKeptPhoto(image.searchParams.get("url"))) image.pathname = "/api/photo";
  else if (!asked || keptWidth(asked) === asked) return NextResponse.next();
  if (asked) image.searchParams.set("w", String(keptWidth(asked)));
  return NextResponse.rewrite(image);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)", "/_next/image"],
};
