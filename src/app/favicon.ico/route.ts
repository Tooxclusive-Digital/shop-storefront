import { getStorefrontConfig } from "@/config/runtime/get-storefront-config";

/**
 * /favicon.ico for whichever store this is. Browsers and link previewers
 * ask for it even when the page names other icons, and it used to be a
 * static file with the SalesCenta logo, served to every store. Now it sends
 * them to the store's own icon (or its logo); only the "store not found"
 * and maintenance pages, which are SalesCenta's, keep the SalesCenta icon.
 */
export const dynamic = "force-dynamic";

const SALESCENTA_ICON = "/images/logo/salescenta-favicon.ico";

export async function GET(req: Request) {
  const config = await getStorefrontConfig();
  const favicon = config.seo?.favicon;

  const target = config.ui?.systemPage
    ? SALESCENTA_ICON
    : (favicon?.ico ??
      favicon?.png ??
      favicon?.svg ??
      favicon?.appleTouch ??
      config.theme?.assets?.logoUrl);

  if (!target) return new Response(null, { status: 404 });

  return new Response(null, {
    status: 302,
    headers: {
      Location: new URL(target, req.url).toString(),
      "Cache-Control": "public, max-age=3600",
    },
  });
}
