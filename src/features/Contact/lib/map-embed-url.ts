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
  if (explicitUrl) return explicitUrl;
  if (!address?.trim()) return undefined;
  return `https://www.google.com/maps?q=${encodeURIComponent(address.trim())}&output=embed`;
}
