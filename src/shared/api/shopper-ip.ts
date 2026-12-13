import "server-only";
import { headers } from "next/headers";

/**
 * The shopper's own address, for the API's per-shopper rate limits. The
 * API sees every call coming from this server, so without it one shopper
 * guessing tracking numbers would use up the limit for everyone.
 *
 * Only for no-store calls: Next keys its fetch cache on headers, so on a
 * cached call it would make a copy per shopper.
 */
export async function shopperIpHeader(): Promise<Record<string, string>> {
  try {
    const h = await headers();
    const ip =
      h.get("cf-connecting-ip")?.trim() ||
      h.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      h.get("x-real-ip")?.trim();
    return ip ? { "X-Shopper-IP": ip.slice(0, 64) } : {};
  } catch {
    return {};
  }
}
