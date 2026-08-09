import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

export async function POST(req: Request) {
  const secret = req.headers.get("x-revalidate-secret");
  if (secret !== process.env.REVALIDATE_SECRET) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const hosts: string[] = Array.isArray(body?.hosts)
    ? body.hosts
    : body?.host
      ? [body.host]
      : [];
  const tags: string[] = Array.isArray(body?.tags) ? body.tags : [];

  // global tag + tenant-specific tag (recommended)
  revalidateTag("storefront-config", "default");
  for (const host of hosts) {
    if (host) revalidateTag(`host:${String(host).toLowerCase()}`, "default");
  }

  // Caller-specified tags — e.g. "services"/"service-categories" from
  // storefrontFetchSafe's per-resource revalidate tags, which aren't
  // covered by the "storefront-config" tag above (that's page-content
  // only, not booking/catalog data).
  for (const tag of tags) {
    if (tag) revalidateTag(tag, "default");
  }

  return NextResponse.json({ ok: true });
}
