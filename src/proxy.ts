import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import {
  SHARE_PAGE_HEADER,
  SHARE_PATH_HEADER,
  isLinkPreview,
  isSharedPage,
} from "@/shared/seo/link-preview";

/**
 * Root layout (a server component) has no access to the request's query
 * string, only headers — so the draft-preview token (?preview_token=...)
 * is forwarded here as a request header the layout's server-side fetch can
 * read, the same way the store host is already resolved via headers.
 *
 * Apps drawing a link preview (WhatsApp, Facebook, X) get the page through
 * /api/share-page, which leaves out the styling they'd have to read past.
 */
export default function proxy(request: NextRequest) {
  // Only 3840 comes here (see the matcher), a size no longer made.
  if (request.nextUrl.pathname === "/_next/image") {
    const image = request.nextUrl.clone();
    image.searchParams.set("w", "2560");
    return NextResponse.rewrite(image);
  }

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

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico).*)",
    {
      source: "/_next/image",
      has: [{ type: "query", key: "w", value: "3840" }],
    },
  ],
};
