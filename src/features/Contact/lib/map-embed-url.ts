/**
 * The Google Maps embed URL for a contact section's map.
 *
 * An explicit `embedUrl` in config always wins — a merchant with a real
 * shopfront wants a specific place pin, not a geocoded guess. Absent
 * one, the URL is derived from the address already in `info.locations`,
 * so the map follows the address instead of being a second copy of it
 * that silently drifts when only one is edited.
 *
 * The `?q=` form is used rather than the official Maps Embed API
 * (`/maps/embed/v1/place`) because it needs no API key. It geocodes the
 * text at load time, so it pins the centroid of whatever the address
 * describes — exact for a street address, approximate for "Croydon &
 * London". That suits a merchant who travels; it is not turn-by-turn
 * directions to a front door.
 */
export function resolveMapEmbedUrl(
  explicitUrl: string | undefined,
  address: string | undefined,
): string | undefined {
  // The address wins over a stored embedUrl.
  //
  // Only the contact page's editor rewrites embedUrl when an address
  // changes; the homepage block keeps its own copy that nothing updates,
  // so a saved URL there outlives the address it was built from. Letting
  // it win meant a merchant could change their address and watch the map
  // keep pointing at the old place, with nothing to indicate why.
  //
  // A stored URL still serves a store with no address, and one that is
  // not a derived ?q= link — a hand-picked place pin — is left alone.
  const derived = address?.trim()
    ? `https://www.google.com/maps?q=${encodeURIComponent(address.trim())}&output=embed`
    : undefined;

  if (explicitUrl && !isDerivedSearchUrl(explicitUrl)) return explicitUrl;
  return derived ?? explicitUrl;
}

/**
 * Whether a URL is one this helper (or the contact editor) generated
 * from an address, as opposed to a specific place link a merchant
 * chose deliberately. Only the generated kind is safe to replace.
 */
function isDerivedSearchUrl(url: string): boolean {
  return /^https:\/\/www\.google\.com\/maps\?q=/.test(url);
}
