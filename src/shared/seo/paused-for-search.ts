import { opensWhilePaused } from "@/features/preview/paused";

const SEARCH_ENGINES =
  /googlebot|google-inspectiontool|storebot-google|bingbot|duckduckbot|yandexbot|applebot/i;

const KEEP_MS = 60_000;
const known = new Map<string, { paused: boolean; at: number }>();

/**
 * Whether to answer a search engine with "503, come back later": the shop is
 * offline for now, so its pages should keep their place in the results. A
 * page can't set its own status, so the proxy asks. Any doubt means no.
 */
export async function isPausedForSearch(
  host: string,
  path: string,
  userAgent: string | null,
): Promise<boolean> {
  if (!SEARCH_ENGINES.test(userAgent ?? "")) return false;
  if (opensWhilePaused(path) || /\.\w+$/.test(path)) return false;

  const last = known.get(host);
  if (last && Date.now() - last.at < KEEP_MS) return last.paused;

  let paused = false;
  try {
    const base = (
      process.env.BACKEND_URL ??
      process.env.NEXT_PUBLIC_BACKEND_URL ??
      ""
    ).replace(/\/+$/, "");
    const res = await fetch(`${base}/api/storefront-config/config`, {
      headers: { "X-Store-Host": host },
      cache: "no-store",
      signal: AbortSignal.timeout(3000),
    });
    const body = res.ok ? await res.json() : null;
    paused = (body?.data ?? body)?.meta?.paused === true;
  } catch {
    return false;
  }
  if (known.size > 500) known.clear();
  known.set(host, { paused, at: Date.now() });
  return paused;
}
