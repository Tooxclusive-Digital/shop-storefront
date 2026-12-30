/**
 * The merchant's private preview. The link carries a token that lasts half an
 * hour; it is kept in a cookie so the preview carries on from page to page.
 */
export const PREVIEW_COOKIE = "sc_preview";
/** Set while the merchant has the samples hidden. */
export const HIDE_SAMPLES_COOKIE = "sc_hide_samples";
export const PREVIEW_SECONDS = 30 * 60;

/** Ends the preview on whichever page it is added to. */
export const EXIT_PREVIEW_PARAM = "exit_preview";

/** What the API needs to know about the preview, for the browser's calls. */
export function previewHeadersFromCookies(): Record<string, string> {
  if (typeof document === "undefined") return {};
  const read = (name: string) =>
    document.cookie
      .split("; ")
      .find((c) => c.startsWith(`${name}=`))
      ?.slice(name.length + 1);
  // In the customiser's frame the token is in the address instead.
  const kept = read(PREVIEW_COOKIE);
  const token =
    new URLSearchParams(window.location.search).get("preview_token") ??
    (kept ? decodeURIComponent(kept) : null);
  if (!token) return {};
  return {
    "X-Preview-Token": token,
    ...(read(HIDE_SAMPLES_COOKIE) ? { "X-Hide-Samples": "1" } : {}),
  };
}
