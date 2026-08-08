import { storefrontFetch } from "@/shared/api/fetch";
import { proxyStorefront } from "@/shared/api/storefront-proxy";

export async function GET(
  req: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const date = new URL(req.url).searchParams.get("date");

  if (!date) {
    return Response.json({ message: "date is required" }, { status: 400 });
  }

  return proxyStorefront(() =>
    storefrontFetch(`/api/storefront-services/${slug}/availability`, {
      params: { date },
      cache: "no-store",
    }),
  );
}
