import "server-only";
import { getStorefrontConfig } from "@/shared/api/storefront-config";

/** Photos asked for lately, so one busy page doesn't ask on every view. */
const asked = new Map<string, number>();
const AGAIN_AFTER = 10 * 60 * 1000;

/** Has the backend make a photo's ready copies. Never throws. */
export async function askForPhotoSizes(src: string): Promise<void> {
  const secret = process.env.REVALIDATE_SECRET;
  if (!secret) return;
  const now = Date.now();
  if (now - (asked.get(src) ?? -Infinity) < AGAIN_AFTER) return;
  if (asked.size > 5_000) asked.clear();
  asked.set(src, now);
  try {
    await fetch(
      `${getStorefrontConfig().baseUrl}/api/internal/photos/prepare`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-revalidate-secret": secret,
        },
        body: JSON.stringify({ photo: src }),
        cache: "no-store",
        signal: AbortSignal.timeout(5_000),
      },
    );
  } catch {
    // The photo was still shown. The next view after a while asks again.
  }
}
