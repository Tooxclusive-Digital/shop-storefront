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
import {
  EXIT_PREVIEW_PARAM,
  HIDE_SAMPLES_COOKIE,
  PREVIEW_COOKIE,
  PREVIEW_SECONDS,
} from "@/features/preview/preview-cookies";
import { EDIT_HEADER, EDIT_PARAM } from "@/features/edit-mode/edit-mode";
import { PATH_HEADER } from "@/features/preview/paused";
import { isPausedForSearch } from "@/shared/seo/paused-for-search";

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
 *
 * The token is kept in a cookie too, so the preview carries on from page to
 * page and in the calls a page makes. ?exit_preview=1 ends it.
 */
export default async function proxy(request: NextRequest) {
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

  // The address the visitor asked for; behind the host's proxy, the
  // request's own is an internal one.
  const address =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    "";
  const scheme =
    request.headers.get("x-forwarded-proto")?.split(",")[0] ??
    request.nextUrl.protocol.replace(":", "");
  const host = address.split(":")[0].toLowerCase();

  if (request.nextUrl.searchParams.has(EXIT_PREVIEW_PARAM)) {
    const url = request.nextUrl.clone();
    url.searchParams.delete(EXIT_PREVIEW_PARAM);
    const response = NextResponse.redirect(
      new URL(`${url.pathname}${url.search}`, `${scheme}://${address}`),
    );
    response.cookies.delete(PREVIEW_COOKIE);
    response.cookies.delete(HIDE_SAMPLES_COOKIE);
    return response;
  }

  const { pathname } = request.nextUrl;
  if (
    await isPausedForSearch(host, pathname, request.headers.get("user-agent"))
  ) {
    return new NextResponse("We'll be back soon.", {
      status: 503,
      headers: { "Retry-After": "86400", "Cache-Control": "no-store" },
    });
  }

  const headers = new Headers(request.headers);
  headers.set(PATH_HEADER, pathname);

  const fresh = request.nextUrl.searchParams.get("preview_token");
  const token = fresh ?? request.cookies.get(PREVIEW_COOKIE)?.value;
  headers.delete("x-hide-samples");
  // Inside the customiser the token stays in the address: no cookie, so the
  // merchant's own visits to the shop don't turn into previews.
  const editing = !!fresh && request.nextUrl.searchParams.has(EDIT_PARAM);
  headers.delete(EDIT_HEADER);
  if (editing) headers.set(EDIT_HEADER, "1");
  if (token) {
    headers.set("x-preview-token", token);
    if (request.cookies.has(HIDE_SAMPLES_COOKIE))
      headers.set("x-hide-samples", "1");
  }

  const response = NextResponse.next({ request: { headers } });
  // Readable by the page: its own calls to the API send the token along.
  if (fresh && !editing) {
    response.cookies.set(PREVIEW_COOKIE, fresh, {
      path: "/",
      sameSite: "lax",
      secure: scheme === "https",
      maxAge: PREVIEW_SECONDS,
    });
  }
  return response;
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
