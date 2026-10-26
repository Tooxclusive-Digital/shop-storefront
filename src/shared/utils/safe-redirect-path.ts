/**
 * A path on this site to send someone to after signing in, or `fallback`.
 * Never another site: the value comes from the URL, so anyone can craft
 * one. "//evil.com" and "/\evil.com" both start with a slash, yet browsers
 * read each as another host.
 */
export function safeRedirectPath(
  raw: string | null | undefined,
  fallback: string,
): string {
  if (!raw || !raw.startsWith("/")) return fallback;
  if (raw.startsWith("//") || raw.startsWith("/\\")) return fallback;
  return raw;
}
