import { storefrontFetchSafe } from "@/shared/api/fetch";
import { NextResponse } from "next/server";

type SubscribeBody = {
  email: string;
  source?: string;
};

function getRequestHost(req: Request) {
  const forwardedHost = req.headers.get("x-forwarded-host");
  if (forwardedHost) return forwardedHost.split(",")[0].trim();

  const host = req.headers.get("host");
  if (host) return host;

  const origin = req.headers.get("origin");
  if (origin) {
    try {
      return new URL(origin).host;
    } catch {}
  }

  return "";
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as SubscribeBody | null;

  if (!body?.email || typeof body.email !== "string") {
    return NextResponse.json(
      { ok: false, message: "Email is required" },
      { status: 400 },
    );
  }

  const storeHostRaw = getRequestHost(req);
  const storeHost = storeHostRaw.replace(/:\d+$/, ""); // strip port if present
  if (!storeHost) {
    return NextResponse.json(
      { ok: false, message: "Missing host" },
      { status: 400 },
    );
  }

  const pageUrl = req.headers.get("origin") ?? undefined;
  const referrer = req.headers.get("referer") ?? undefined;
  const userAgent = req.headers.get("user-agent") ?? undefined;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  // The backend route is /api/mail/subscribe — the "public" segment this
  // used to include does not exist, so this proxy 404'd on every call.
  // See channels/storefront/mail/mail.controller.ts @Post('subscribe'),
  // under main.ts's global "api" prefix.
  //
  // Nothing calls this route today: themes post to the backend directly
  // via storefrontAxios (see features/newsletter/lib/use-subscribe.ts).
  // Left working rather than deleted, since a server-side proxy is the
  // right place to add rate limiting or a secret if that is ever needed.
  const result = await storefrontFetchSafe<any>("/api/mail/subscribe", {
    method: "POST",
    body: {
      email: body.email,
      source: body.source ?? "form",
    },
    headers: {
      // ✅ critical: backend uses this to resolve which store/company
      "X-Store-Host": storeHost,

      ...(pageUrl ? { "X-Page-Url": pageUrl } : {}),
      ...(referrer ? { "X-Referrer": referrer } : {}),
      ...(userAgent ? { "X-User-Agent": userAgent } : {}),
    },
  });

  if (!result.ok) {
    return NextResponse.json(
      { ok: false, error: result.error },
      { status: result.statusCode || 500 },
    );
  }

  return NextResponse.json({ ok: true, data: result.data }, { status: 200 });
}
