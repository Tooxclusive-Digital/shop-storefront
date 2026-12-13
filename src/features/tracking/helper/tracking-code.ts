/** The letters a tracking number uses: no 0/O, 1/I/L (backend:
 * tracking-code.ts). */
const ALPHABET = /^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$/;

/**
 * A typed tracking number as the URL wants it, 7KQ4-M9XP; null if it
 * can't be one. Takes it with or without the dash, spaces or lower case.
 */
export function tidyTrackingCode(raw: string): string | null {
  const code = raw.toUpperCase().replace(/[^A-Z0-9]/g, "");
  return ALPHABET.test(code) ? `${code.slice(0, 4)}-${code.slice(4)}` : null;
}
